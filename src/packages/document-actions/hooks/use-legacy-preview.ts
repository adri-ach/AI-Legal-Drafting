import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { useDocumentActions } from '../context';

const MIME_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

function getMimeType(filename: string): string | undefined {
  const dotIndex = filename.lastIndexOf('.');
  const ext = dotIndex >= 0 ? filename.slice(dotIndex + 1).toLowerCase() : '';
  return MIME_TYPES[ext];
}

/** Preview for the deprecated legacy signing backend, routed through `legacyApi`. */
export function useLegacyPreview(documentId: number | undefined, filename: string, enabled = true) {
  const { legacyApi } = useDocumentActions();
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: legacyApi?.previewQueryKey(documentId ?? 0) ?? ['document-actions', 'legacy-preview'],
    queryFn: () => legacyApi!.fetchPreview(documentId!),
    enabled: enabled && documentId != null && !!legacyApi,
    staleTime: 5 * 60 * 1000,
    gcTime: 2 * 60 * 1000,
  });

  const correctedBlob = useMemo(() => {
    if (!data) return null;
    const expectedMime = getMimeType(filename);
    if (expectedMime && data.type !== expectedMime) {
      return new Blob([data], { type: expectedMime });
    }
    return data;
  }, [data, filename]);

  useEffect(() => {
    if (correctedBlob) {
      const url = URL.createObjectURL(correctedBlob);
      setObjectUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    }
    setObjectUrl(null);
    return undefined;
  }, [correctedBlob]);

  return {
    objectUrl,
    data: data ?? null,
    isLoading,
    error: error instanceof Error ? error : null,
  };
}
