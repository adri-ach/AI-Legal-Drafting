import { forwardRef, useRef, type InputHTMLAttributes } from 'react';
import { cn } from '../lib/cn';
import { Button } from './button';
import { CheckCircleIcon, DownloadIcon, TrashIcon } from './icons';

export interface FileUploadProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'onChange' | 'value'
> {
  value: File | null;
  onChange: (file: File | null) => void;
  accept?: string;
  maxSize?: number;
  error?: string;
  label?: string;
  className?: string;
}

export const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(
  (
    {
      value,
      onChange,
      accept = 'image/*',
      maxSize: _maxSize,
      error,
      label = 'Choose file',
      className,
      required = false,
      disabled = false,
      ...props
    },
    _ref,
  ) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0] ?? null;
      onChange(file);
      // Reset input to allow selecting the same file again
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    };

    const handleDownload = () => {
      if (!value) return;
      const url = URL.createObjectURL(value);
      const a = document.createElement('a');
      a.href = url;
      a.download = value.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };

    const handleDelete = () => {
      onChange(null);
    };

    const handleButtonClick = () => {
      inputRef.current?.click();
    };

    const formatFileSize = (bytes: number): string => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    };

    return (
      <div className={cn('flex flex-col gap-2', className)}>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
          disabled={disabled}
          {...props}
        />

        <Button
          type="button"
          variant="outline-secondary"
          size="sm"
          onClick={handleButtonClick}
          disabled={disabled}
          className="w-fit"
        >
          {value ? 'Change file' : label}
          {required && !value && <span className="text-error-500">*</span>}
        </Button>

        {value && (
          <div className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-white p-3">
            <CheckCircleIcon className="text-success-500 size-5 flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-neutral-950">{value.name}</p>
              <p className="text-[11px] text-neutral-500">{formatFileSize(value.size)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="hover:text-brand-600 text-neutral-600 transition-colors"
                title="Download"
              >
                <DownloadIcon className="size-5" />
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={disabled}
                className="hover:text-error-500 text-neutral-600 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                title="Delete"
              >
                <TrashIcon className="size-5" />
              </button>
            </div>
          </div>
        )}

        {error && <p className="text-error-500 text-[11px]">{error}</p>}
      </div>
    );
  },
);

FileUpload.displayName = 'FileUpload';
