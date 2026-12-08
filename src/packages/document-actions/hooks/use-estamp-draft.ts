import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { placementDraftSchema, readStored, writeStored } from '../lib/browser-draft-storage';
import { readDocumentStep } from '../lib/document-url-state';
import { useEStampStore } from '../stores/estamp-store';
import type { StampFormValues } from '../types/estamp';
import type { EStampGuidedStep } from '../components/EStampSidebar';

const collectorSchema = z.object({
  identityType: z.string(),
  identityNumber: z.string(),
  identityName: z.string(),
  location: z.string(),
});
const draftSchema = placementDraftSchema.extend({
  values: collectorSchema.extend({
    documentType: z.string(),
    documentName: z.string(),
    documentNumber: z.string(),
    documentDate: z.string(),
  }),
  step: z.enum(['details', 'place', 'save']),
});

export function useEstampDraft({
  id,
  scope,
  open,
  methods,
  urlDocumentId,
  defaults,
}: {
  id: string | null;
  scope: string;
  urlDocumentId?: string | null;
  open: boolean;
  methods: UseFormReturn<StampFormValues>;
  defaults: StampFormValues;
}) {
  const client = useQueryClient();
  const [step, setStepState] = useState<EStampGuidedStep>(() =>
    readDocumentStep(new URL(window.location.href), urlDocumentId, 'estamp', 'place'),
  );
  const stepRef = useRef<EStampGuidedStep>(step);
  const saveRef = useRef<(() => void) | null>(null);
  const completed = useRef(false);
  const collectorKey = JSON.stringify(['estamp-draft-v1', scope, 'collector']);
  const documentKey = JSON.stringify(['estamp-draft-v1', scope, id]);

  useLayoutEffect(() => {
    if (!open) return;
    completed.current = false;
    const collector =
      client.getQueryData<z.infer<typeof collectorSchema>>([collectorKey]) ??
      readStored(collectorKey, collectorSchema);
    const draft = id
      ? (client.getQueryData<z.infer<typeof draftSchema>>([documentKey]) ??
        readStored(documentKey, draftSchema))
      : null;
    methods.reset(draft?.values ?? { ...defaults, ...collector });
    const state = useEStampStore.getState();
    useEStampStore.setState({
      positions: draft?.positions ?? [],
      lastId: Math.max(0, ...(draft?.positions.map((position) => position.id) ?? [])),
      currentPage: draft?.currentPage ?? 1,
      pdfDimensions: draft?.pdfDimensions ?? state.pdfDimensions,
    });
    stepRef.current = readDocumentStep(
      new URL(window.location.href),
      urlDocumentId,
      'estamp',
      draft?.step ?? 'place',
    );
    setStepState(stepRef.current);
    const save = () => {
      if (completed.current) return;
      const values = methods.getValues();
      const collectorValues = collectorSchema.parse(values);
      client.setQueryData([collectorKey], collectorValues);
      writeStored(collectorKey, collectorValues);
      if (!id || stepRef.current === 'sign') return;
      const { positions, currentPage, pdfDimensions } = useEStampStore.getState();
      const nextDraft = { values, positions, currentPage, pdfDimensions, step: stepRef.current };
      client.setQueryData([documentKey], nextDraft);
      writeStored(documentKey, nextDraft);
    };
    saveRef.current = save;
    const formSubscription = methods.watch(() => save());
    const unsubscribeStore = useEStampStore.subscribe(save);
    return () => {
      saveRef.current = null;
      formSubscription.unsubscribe();
      unsubscribeStore();
    };
  }, [client, collectorKey, documentKey, id, open, methods, defaults, urlDocumentId]);

  const setStep = useCallback((next: EStampGuidedStep) => {
    stepRef.current = next;
    setStepState(next);
    saveRef.current?.();
  }, []);

  const clear = useCallback(() => {
    completed.current = true;
    client.removeQueries({ queryKey: [documentKey], exact: true });
    writeStored(documentKey, null);
  }, [client, documentKey]);

  const hasPlacements = (documentId: string) => {
    const key = JSON.stringify(['estamp-draft-v1', scope, documentId]);
    const draft =
      client.getQueryData<z.infer<typeof draftSchema>>([key]) ?? readStored(key, draftSchema);
    return !!draft?.positions.length;
  };

  const restartCompleted = useCallback(() => {
    if (!completed.current) return false;
    const collector =
      client.getQueryData<z.infer<typeof collectorSchema>>([collectorKey]) ??
      readStored(collectorKey, collectorSchema);
    methods.reset({ ...defaults, ...collector });
    useEStampStore.setState({ positions: [], lastId: 0, currentPage: 1 });
    stepRef.current = 'place';
    setStepState('place');
    completed.current = false;
    return true;
  }, [client, collectorKey, methods, defaults]);

  return { step, setStep, clear, hasPlacements, restartCompleted };
}
