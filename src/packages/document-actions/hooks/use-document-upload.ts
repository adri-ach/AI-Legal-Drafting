import { useCallback, useRef, useState } from 'react';

export type UploadFileStatus = '' | 'uploading' | 'success' | 'failed';
export type UploadFileServerId = string | number;

export interface UploadFileItem {
  file: File;
  status: UploadFileStatus;
  serverId?: UploadFileServerId;
  error?: string;
  /** 0–100 while uploading. */
  progress?: number;
}

export type UploadFilesMap = Record<string, UploadFileItem>;

export interface DocumentUploadStrategy {
  isReady: boolean;
  /**
   * `onProgress` (0–100) is optional: strategies that can measure bytes sent should call it.
   * Otherwise the hook shows an eased estimate that holds below 100 until the upload resolves.
   */
  uploadFile: (
    file: File,
    onProgress?: (percent: number) => void,
  ) => Promise<{ id?: UploadFileServerId }>;
  deleteFile?: (id: UploadFileServerId) => Promise<void>;
  onUploadSuccess: () => void;
}

export function useDocumentUpload(strategy: DocumentUploadStrategy) {
  const [files, setFiles] = useState<UploadFilesMap>({});
  const [isUploading, setIsUploading] = useState(false);
  const abortRef = useRef(false);

  const addFiles = useCallback((newFiles: File[]) => {
    setFiles((prev) => {
      const next = { ...prev };
      for (const file of newFiles) {
        if (!next[file.name]) next[file.name] = { file, status: '', error: undefined };
      }
      return next;
    });
  }, []);

  const removeFile = useCallback(
    (fileName: string) => {
      setFiles((prev) => {
        const item = prev[fileName];
        if (!item || item.status === 'uploading') return prev;
        if (item.status === 'success' && item.serverId != null && strategy.deleteFile) {
          strategy.deleteFile(item.serverId).catch(() => undefined);
        }
        const next = { ...prev };
        delete next[fileName];
        return next;
      });
    },
    [strategy],
  );

  const startUpload = useCallback(async () => {
    if (!strategy.isReady) return;
    abortRef.current = false;
    setIsUploading(true);
    const entries = Object.entries(files).filter(
      ([, item]) => item.status === '' || item.status === 'failed',
    );
    let hadSuccess = false;
    for (const [name, item] of entries) {
      if (abortRef.current) break;
      setFiles((prev) => ({
        ...prev,
        [name]: { ...prev[name], status: 'uploading', error: undefined, progress: 0 },
      }));
      const setProgress = (progress: number) =>
        setFiles((prev) => (prev[name] ? { ...prev, [name]: { ...prev[name], progress } } : prev));
      let reported = false;
      let estimate = 0;
      const timer = setInterval(() => {
        if (reported) return;
        estimate += (90 - estimate) * 0.08;
        setProgress(Math.round(estimate));
      }, 200);
      try {
        const result = await strategy.uploadFile(item.file, (percent) => {
          reported = true;
          setProgress(Math.max(0, Math.min(100, Math.round(percent))));
        });
        hadSuccess = true;
        setFiles((prev) => ({
          ...prev,
          [name]: { ...prev[name], status: 'success', serverId: result.id, progress: 100 },
        }));
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Upload failed';
        setFiles((prev) => ({
          ...prev,
          [name]: { ...prev[name], status: 'failed', error: message, progress: undefined },
        }));
      } finally {
        clearInterval(timer);
      }
    }
    if (hadSuccess) strategy.onUploadSuccess();
    setIsUploading(false);
  }, [files, strategy]);

  const reset = useCallback(() => {
    abortRef.current = true;
    setFiles({});
    setIsUploading(false);
  }, []);

  const fileEntries = Object.entries(files);
  const isEmpty = fileEntries.length === 0;
  const pendingCount = fileEntries.filter(
    ([, file]) => file.status === '' || file.status === 'failed',
  ).length;
  const successCount = fileEntries.filter(([, file]) => file.status === 'success').length;
  const failedCount = fileEntries.filter(([, file]) => file.status === 'failed').length;

  return {
    files,
    addFiles,
    removeFile,
    startUpload,
    reset,
    isUploading,
    hasCompleted: !isEmpty && pendingCount === 0 && !isUploading,
    isEmpty,
    pendingCount,
    successCount,
    failedCount,
  };
}
