import { type SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

export function DefaultCloseIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" fill="none" />
      <path d="M16 16L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CaretDownIcon(props: IconProps) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M4 6L8 10L12 6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CheckIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M13.3337 4L6.00033 11.3333L2.66699 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CheckCircleIcon(props: IconProps) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M11 6L7 10L5 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ApprovalIcon(props: IconProps) {
  return (
    <svg width="16" height="16" viewBox="0 0 10 11.8667" fill="currentColor" {...props}>
      <path d="M8.8 11.8667H1.2C0.866667 11.8667 0.583333 11.7471 0.35 11.508C0.116667 11.2693 0 10.9889 0 10.6667V8.4C0 8.06667 0.116667 7.78333 0.35 7.55C0.583333 7.31667 0.866667 7.2 1.2 7.2H8.8C9.13333 7.2 9.41667 7.31667 9.65 7.55C9.88333 7.78333 10 8.06667 10 8.4V10.6667C10 10.9889 9.88333 11.2693 9.65 11.508C9.41667 11.7471 9.13333 11.8667 8.8 11.8667ZM8.38333 9.53333C8.56111 9.53333 8.70845 9.47489 8.82533 9.358C8.94178 9.24156 9 9.09444 9 8.91667V8.81667C9 8.63889 8.94178 8.49178 8.82533 8.37533C8.70845 8.25844 8.56111 8.2 8.38333 8.2H1.61667C1.43889 8.2 1.29178 8.25844 1.17533 8.37533C1.05844 8.49178 1 8.63889 1 8.81667V8.91667C1 9.09444 1.05844 9.24156 1.17533 9.358C1.29178 9.47489 1.43889 9.53333 1.61667 9.53333H8.38333ZM7.73333 3.41667L5.5 6.51667C5.43333 6.59444 5.35556 6.65556 5.26667 6.7C5.17778 6.74444 5.08889 6.76667 5 6.76667C4.91111 6.76667 4.82222 6.74444 4.73333 6.7C4.64444 6.65556 4.56667 6.59444 4.5 6.51667L2.26667 3.41667C2.18889 3.30556 2.13067 3.186 2.092 3.058C2.05289 2.93044 2.03333 2.78333 2.03333 2.61667C2.03333 1.87222 2.32778 1.25 2.91667 0.75C3.50556 0.25 4.2 0 5 0C5.8 0 6.49733 0.25 7.092 0.75C7.68622 1.25 7.98333 1.87222 7.98333 2.61667C7.98333 2.78333 7.96111 2.93044 7.91667 3.058C7.87222 3.186 7.81111 3.30556 7.73333 3.41667ZM5 5.66667L7 2.91667C7 2.37222 6.80289 1.91667 6.40867 1.55C6.014 1.18333 5.54444 1 5 1C4.45556 1 3.986 1.18333 3.59133 1.55C3.19711 1.91667 3 2.37222 3 2.91667L5 5.66667Z" />
    </svg>
  );
}

export function DomainIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 19.25 17.5" fill="currentColor" aria-hidden {...props}>
      <path d="M1.5 17.5C1.08333 17.5 0.729 17.354 0.437 17.062C0.145667 16.7707 0 16.4167 0 16V1.5C0 1.1 0.145667 0.75 0.437 0.45C0.729 0.15 1.08333 0 1.5 0H8C8.4 0 8.75 0.15 9.05 0.45C9.35 0.75 9.5 1.1 9.5 1.5V4H17.75C18.1667 4 18.521 4.15 18.813 4.45C19.1043 4.75 19.25 5.1 19.25 5.5V16C19.25 16.4167 19.1043 16.7707 18.813 17.062C18.521 17.354 18.1667 17.5 17.75 17.5H1.5ZM1.5 16H4V13.5H1.5V16ZM1.5 12H4V9.5H1.5V12ZM1.5 8H4V5.5H1.5V8ZM1.5 4H4V1.5H1.5V4ZM5.5 16H8V13.5H5.5V16ZM5.5 12H8V9.5H5.5V12ZM5.5 8H8V5.5H5.5V8ZM5.5 4H8V1.5H5.5V4ZM9.5 16H17.75V5.5H9.5V8H11.675V9.5H9.5V12H11.675V13.5H9.5V16ZM13.875 9.5V8H15.375V9.5H13.875ZM13.875 13.5V12H15.375V13.5H13.875Z" />
    </svg>
  );
}

/** Solid counterpart to {@link CheckCircleIcon}, which is stroked. */
export function CheckCircleFilledIcon(props: IconProps) {
  return (
    <svg width="16" height="16" viewBox="0 0 19 19" fill="none" {...props}>
      <path
        d="M8.075 11.65L5.725 9.3C5.59167 9.16667 5.421 9.10433 5.213 9.113C5.00433 9.121 4.83333 9.19167 4.7 9.325C4.55 9.475 4.475 9.65 4.475 9.85C4.475 10.05 4.55 10.225 4.7 10.375L7.45 13.125C7.61667 13.2917 7.825 13.375 8.075 13.375C8.325 13.375 8.54167 13.2917 8.725 13.125L14.3 7.525C14.4333 7.39167 14.496 7.22067 14.488 7.012C14.4793 6.804 14.4083 6.63333 14.275 6.5C14.125 6.35 13.95 6.275 13.75 6.275C13.55 6.275 13.375 6.35 13.225 6.5L8.075 11.65ZM9.5 19C8.18333 19 6.946 18.75 5.788 18.25C4.62933 17.75 3.625 17.075 2.775 16.225C1.925 15.375 1.25 14.3707 0.75 13.212C0.25 12.054 0 10.8167 0 9.5C0 8.18333 0.25 6.94567 0.75 5.787C1.25 4.629 1.925 3.625 2.775 2.775C3.625 1.925 4.62933 1.25 5.788 0.75C6.946 0.25 8.18333 0 9.5 0C10.8167 0 12.0543 0.25 13.213 0.75C14.371 1.25 15.375 1.925 16.225 2.775C17.075 3.625 17.75 4.629 18.25 5.787C18.75 6.94567 19 8.18333 19 9.5C19 10.8167 18.75 12.054 18.25 13.212C17.75 14.3707 17.075 15.375 16.225 16.225C15.375 17.075 14.371 17.75 13.213 18.25C12.0543 18.75 10.8167 19 9.5 19ZM9.5 17.5C11.7167 17.5 13.6043 16.721 15.163 15.163C16.721 13.6043 17.5 11.7167 17.5 9.5C17.5 7.28333 16.721 5.39567 15.163 3.837C13.6043 2.279 11.7167 1.5 9.5 1.5C7.28333 1.5 5.396 2.279 3.838 3.837C2.27933 5.39567 1.5 7.28333 1.5 9.5C1.5 11.7167 2.27933 13.6043 3.838 15.163C5.396 16.721 7.28333 17.5 9.5 17.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function PrintIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <path
        d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5a1 1 0 0 1-1 1h-2M7 14h10v6H7z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DownloadIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M14 10V12.6667C14 13.0203 13.8595 13.3594 13.6095 13.6095C13.3594 13.8595 13.0203 14 12.6667 14H3.33333C2.97971 14 2.64057 13.8595 2.39052 13.6095C2.14048 13.3594 2 13.0203 2 12.6667V10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.66699 6.66699L8.00033 10.0003L11.3337 6.66699"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 10V2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowUpwardIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M12 19V5M5 12l7-7 7 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M15 18l-6-6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M9 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MoreHorizIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <circle cx="6" cy="12" r="1.5" fill="currentColor" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      <circle cx="18" cy="12" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function ZoomInIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M5.25 12h13.5M12 5.25v13.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ZoomOutIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M5.25 12h13.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ResetZoomIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <circle cx="10.5" cy="10.5" r="6" stroke="currentColor" strokeWidth="2" />
      <path d="M15 15l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ChevronLeftDoubleIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M11 18l-6-6 6-6M18 18l-6-6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChevronRightDoubleIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M13 18l6-6-6-6M6 18l6-6-6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TrashIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M2 4H3.33333H14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.33301 4.00033V2.66699C5.33301 2.31337 5.47348 1.97423 5.72353 1.72418C5.97358 1.47413 6.31272 1.33366 6.66634 1.33366H9.33301C9.68663 1.33366 10.0258 1.47413 10.2758 1.72418C10.5259 1.97423 10.6663 2.31337 10.6663 2.66699V4.00033M12.6663 4.00033V13.3337C12.6663 13.6873 12.5259 14.0264 12.2758 14.2765C12.0258 14.5265 11.6866 14.667 11.333 14.667H4.66634C4.31272 14.667 3.97358 14.5265 3.72353 14.2765C3.47348 14.0264 3.33301 13.6873 3.33301 13.3337V4.00033H12.6663Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// --- File-type icons --------------------------------------------------------
// Shared page outline (with a folded top-right corner) used by the document
// file-type glyphs below. Office types get a short letter label since the page
// shape alone is not enough to tell them apart at small sizes.
const FILE_PAGE_PATH =
  'M6 3H13L19 9V20C19 20.5523 18.5523 21 18 21H6C5.44772 21 5 20.5523 5 20V4C5 3.44772 5.44772 3 6 3Z';
const FILE_FOLD_PATH = 'M13 3V8C13 8.55228 13.4477 9 14 9H19';

function FilePage({ children, ...props }: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path d={FILE_PAGE_PATH} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d={FILE_FOLD_PATH} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      {children}
    </svg>
  );
}

function FileLabel({ children }: { children: string }) {
  return (
    <text
      x="12"
      y="17.5"
      textAnchor="middle"
      fontSize="5.5"
      fontWeight="700"
      letterSpacing="-0.3"
      fill="currentColor"
      stroke="none"
    >
      {children}
    </text>
  );
}

export function FileGenericIcon(props: IconProps) {
  return <FilePage {...props} />;
}

export function FilePdfIcon(props: IconProps) {
  return (
    <FilePage {...props}>
      <FileLabel>PDF</FileLabel>
    </FilePage>
  );
}

export function FileWordIcon(props: IconProps) {
  return (
    <FilePage {...props}>
      <FileLabel>DOC</FileLabel>
    </FilePage>
  );
}

export function FileExcelIcon(props: IconProps) {
  return (
    <FilePage {...props}>
      <FileLabel>XLS</FileLabel>
    </FilePage>
  );
}

export function FileCsvIcon(props: IconProps) {
  return (
    <FilePage {...props}>
      <FileLabel>CSV</FileLabel>
    </FilePage>
  );
}

export function FilePowerpointIcon(props: IconProps) {
  return (
    <FilePage {...props}>
      <FileLabel>PPT</FileLabel>
    </FilePage>
  );
}

export function FileTextIcon(props: IconProps) {
  return (
    <FilePage {...props}>
      <path d="M8 13h8M8 16h8M8 19h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </FilePage>
  );
}

export function FileArchiveIcon(props: IconProps) {
  return (
    <FilePage {...props}>
      <path
        d="M11 11h2M11 13h2M11 15h2M11 17h2M11 19h2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </FilePage>
  );
}

export function FileImageIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <rect
        x="4"
        y="4"
        width="16"
        height="16"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <circle cx="9" cy="9.5" r="1.5" fill="currentColor" />
      <path
        d="M5 17l3.5-3.5 2.5 2.5 3.5-4L19 17"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FileLinkIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M11 8.5l1-1a3 3 0 0 1 4.5 4l-1 1M13 15.5l-1 1a3 3 0 0 1-4.5-4l1-1M9.5 14.5l5-5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FolderIcon(props: IconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M4 7C4 5.89543 4.89543 5 6 5H10L12 7H18C19.1046 7 20 7.89543 20 9V17C20 18.1046 19.1046 19 18 19H6C4.89543 19 4 18.1046 4 17V7Z"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
    </svg>
  );
}
// ---------------------------------------------------------------------------
