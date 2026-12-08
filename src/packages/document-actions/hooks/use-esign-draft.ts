import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { placementDraftSchema, readStored, writeStored } from '../lib/browser-draft-storage';
import { readDocumentStep } from '../lib/document-url-state';
import { useESignStore } from '../stores/esign-store';
import type { ESignFormValues } from '../schemas/esign';

const locationSchema = z.object({ location: z.string() });
const draftSchema = placementDraftSchema.extend({ step: z.enum(['details', 'place']) });
type Step = z.infer<typeof draftSchema>['step'];

export function useEsignDraft({
  id,
  scope,
  open,
  methods,
  urlDocumentId,
}: {
  id: string | null;
  scope: string;
  urlDocumentId?: string | null;
  open: boolean;
  methods: UseFormReturn<ESignFormValues>;
}) {
  const client = useQueryClient();
  const [step, setStepState] = useState<Step>(() =>
    readDocumentStep(new URL(window.location.href), urlDocumentId, 'esign', 'place'),
  );
  const stepRef = useRef<Step>(step);
  const saveRef = useRef<(() => void) | null>(null);
  const completed = useRef(false);
  const locationKey = JSON.stringify(['esign-draft-v1', scope, 'location']);
  const documentKey = JSON.stringify(['esign-draft-v1', scope, id]);

  useLayoutEffect(() => {
    if (!open) return;
    completed.current = false;
    const location =
      client.getQueryData<ESignFormValues>([locationKey]) ??
      readStored(locationKey, locationSchema);
    const draft = id
      ? (client.getQueryData<z.infer<typeof draftSchema>>([documentKey]) ??
        readStored(documentKey, draftSchema))
      : null;
    methods.reset(location ?? { location: '' });
    const state = useESignStore.getState();
    useESignStore.setState({
      positions: draft?.positions ?? [],
      lastId: Math.max(0, ...(draft?.positions.map((position) => position.id) ?? [])),
      currentPage: draft?.currentPage ?? 1,
      pdfDimensions: draft?.pdfDimensions ?? state.pdfDimensions,
    });
    stepRef.current = readDocumentStep(
      new URL(window.location.href),
      urlDocumentId,
      'esign',
      draft?.step ?? 'place',
    );
    setStepState(stepRef.current);
    const save = () => {
      if (completed.current) return;
      const location = methods.getValues();
      client.setQueryData([locationKey], location);
      writeStored(locationKey, location);
      if (!id) return;
      const { positions, currentPage, pdfDimensions } = useESignStore.getState();
      const draft = { positions, currentPage, pdfDimensions, step: stepRef.current };
      client.setQueryData([documentKey], draft);
      writeStored(documentKey, draft);
    };
    saveRef.current = save;
    const formSubscription = methods.watch(() => save());
    const unsubscribeStore = useESignStore.subscribe(save);
    return () => {
      saveRef.current = null;
      formSubscription.unsubscribe();
      unsubscribeStore();
    };
  }, [client, locationKey, documentKey, id, open, methods, urlDocumentId]);

  const setStep = useCallback((next: Step) => {
    stepRef.current = next;
    setStepState(next);
    saveRef.current?.();
  }, []);

  const clear = useCallback(() => {
    completed.current = true;
    client.removeQueries({ queryKey: [documentKey], exact: true });
    writeStored(documentKey, null);
  }, [client, documentKey]);

  const restartCompleted = useCallback(() => {
    if (!completed.current) return false;
    methods.reset(
      client.getQueryData<ESignFormValues>([locationKey]) ??
        readStored(locationKey, locationSchema) ?? { location: '' },
    );
    useESignStore.setState({ positions: [], lastId: 0, currentPage: 1 });
    stepRef.current = 'place';
    setStepState('place');
    completed.current = false;
    return true;
  }, [client, locationKey, methods]);

  return { step, setStep, clear, restartCompleted };
}
