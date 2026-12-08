import { useEffect, useRef } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button } from '@business-control-ui/ui';
import { templatesApi } from '@da/features/templates/api/templates-api';
import { templateKeys } from '@da/lib/query-keys';
import { AiLoading } from '../flow/AiLoading';
import { useFlowCopy } from '../../flow-i18n';

const ACTIVE = ['uploaded', 'parsing', 'structuring', 'validating'];
const FAILED = ['failed', 'needs_review'];

interface TemplateExtractionProps {
  templateId: string;
  importId: string;
  onReady(): void;
}

/**
 * Waits for the server's AI extraction of an uploaded template, polling its import every 2 s.
 * A failed import lists the diagnostics and can be retried. Ported from document-automation's
 * TemplatePreparation.
 */
export function TemplateExtraction({ templateId, importId, onReady }: TemplateExtractionProps) {
  const { copy } = useFlowCopy();
  const completed = useRef(false);
  const intent = useRef<{ failure: string; requestId: string } | undefined>(undefined);
  const status = useQuery({
    queryKey: templateKeys.import(templateId, importId),
    queryFn: () => templatesApi.importStatus(templateId, importId),
    retry: false,
    refetchInterval: (query) => (ACTIVE.includes(query.state.data?.status ?? '') ? 2000 : false),
  });
  useEffect(() => {
    if (status.data?.status === 'ready' && !completed.current) {
      completed.current = true;
      onReady();
    }
  }, [status.data?.status, onReady]);
  const retry = useMutation({
    mutationFn: () => {
      // One request id per failure, so a double click does not queue two retries.
      const failure = `${status.data?.latestJob?.id}:${status.data?.updatedAt}`;
      if (intent.current?.failure !== failure)
        intent.current = { failure, requestId: crypto.randomUUID() };
      return templatesApi.retryImport(templateId, importId, intent.current.requestId);
    },
    onSuccess: () => void status.refetch(),
  });

  const failed = FAILED.includes(status.data?.status ?? '');
  if (!failed && !status.isError) {
    const stage = status.data?.latestJob?.stage;
    return (
      <AiLoading
        title={copy.extractingTitle}
        body={stage ? `${copy.extractingBody} ${copy.extractionStage(stage)}` : copy.extractingBody}
      />
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <section className="flex w-full max-w-[480px] flex-col gap-3 rounded-3xl border border-neutral-200 bg-white p-6">
        <p role="alert" className="text-sm font-medium text-neutral-900">
          {failed ? copy.extractionFailed : status.error?.message}
        </p>
        {failed &&
          status.data?.diagnostics.map((item) => (
            <p key={item.code} className="text-sm text-red-700">
              {item.message}
            </p>
          ))}
        {retry.error && (
          <p role="alert" className="text-sm text-red-700">
            {retry.error.message}
          </p>
        )}
        <Button
          type="button"
          variant="outline-dark"
          className="self-start"
          disabled={retry.isPending}
          onClick={() => (failed ? retry.mutate() : void status.refetch())}
        >
          {retry.isPending
            ? copy.extractionRetrying
            : failed
              ? copy.extractionRetry
              : copy.extractionRefresh}
        </Button>
      </section>
    </div>
  );
}
