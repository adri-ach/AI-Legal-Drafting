export { cn } from './lib/cn';
export {
  useSidebarResize,
  clampSidebarWidth,
  SIDEBAR_MIN_WIDTH,
  SIDEBAR_MAX_WIDTH,
  EDITOR_MIN_WIDTH,
} from './hooks/use-sidebar-resize';
export { useStickyColumnShadow, STICKY_COLUMN_SHADOW } from './lib/use-sticky-column-shadow';
export { Avatar, type AvatarProps } from './components/avatar';
export { Breadcrumb, type BreadcrumbItem, type BreadcrumbProps } from './components/breadcrumb';
export {
  DropdownRoot,
  DropdownTrigger,
  DropdownPortal,
  DropdownSeparator,
  DropdownContent,
  DropdownLabel,
  DropdownItem,
} from './components/dropdown-menu';
export { Button } from './components/button';
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from './components/card';
export { CollapsibleRoot, CollapsibleTrigger, CollapsibleContent } from './components/collapsible';
export { Input } from './components/input';
export { Separator } from './components/separator';
export { Progress, type ProgressProps } from './components/progress';
export {
  Select,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectIcon,
  SelectPortal,
  SelectViewport,
  SelectItemText,
  SelectItemIndicator,
  type SelectOption,
  type SelectProps,
} from './components/select';
export { FileUpload, type FileUploadProps } from './components/file-upload';
export { TabsRoot, TabsList, TabsTrigger, TabsContent } from './components/tabs';
export { DetailTabsList, DetailTabsTrigger } from './components/detail-tabs';
export {
  ProjectDetailHeader,
  type ProjectDetailHeaderProps,
} from './components/project-detail-header';
export {
  ActivityTimeline,
  type ActivityTimelineItem,
  type ActivityTimelineNote,
  type ActivityTimelineProps,
} from './components/activity-timeline';
export { EmptyState, type EmptyStateProps } from './components/empty-state';
export { PdfPreviewPane, type PdfPreviewLabels } from './components/pdf-preview-pane';
export { PdfViewer, type PdfDimensions, type PdfViewerLabels } from './components/pdf-viewer';
export {
  PdfPreviewToolbar,
  MIN_SCALE,
  MAX_SCALE,
  ZOOM_STEP,
  type PdfPreviewToolbarLabels,
} from './components/pdf-preview-toolbar';
export { withPdfPasswordPrompt, type PdfPasswordHandler } from './components/pdf-password';
export {
  PreviewUnavailable,
  type PreviewUnavailableLabels,
} from './components/preview-unavailable';
export { resolvePreviewKind, type PreviewKind } from './components/pdf-preview-kind';
export {
  ApprovalIcon,
  CheckCircleIcon,
  DefaultCloseIcon,
  DomainIcon,
  DownloadIcon,
  FileArchiveIcon,
  FileCsvIcon,
  FileExcelIcon,
  FileGenericIcon,
  FileImageIcon,
  FileLinkIcon,
  FilePdfIcon,
  FilePowerpointIcon,
  FileTextIcon,
  FileWordIcon,
  FolderIcon,
  MoreHorizIcon,
  SearchIcon,
} from './components/icons';
export { FileTypeIcon } from './components/file-type-icon';
export { getFileTypeCategory, type FileTypeCategory } from './lib/file-type-category';
export {
  DocumentTree,
  type DocumentTreeNode,
  type DocumentTreeLevel,
  type DocumentTreeProps,
} from './components/document-tree';
export {
  SelectedDocumentsPanel,
  type SelectedDocument,
  type SelectedDocumentsPanelProps,
} from './components/selected-documents-panel';
export {
  DocumentPickerDrawer,
  type DocumentPickerSource,
  type DocumentPickerDrawerLabels,
  type DocumentPickerDrawerProps,
} from './components/document-picker-drawer';
export {
  FolderContentsDrawer,
  type FolderContentsDrawerProps,
} from './components/folder-contents-drawer';
export {
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
  TooltipContent,
  TooltipPortal,
} from './components/tooltip';
export { FormMessage, type FormMessageProps } from './components/form-message';
export { Label, type LabelProps } from './components/label';
export {
  RadioGroup,
  RadioGroupItem,
  type RadioGroupProps,
  type RadioGroupItemProps,
} from './components/radio-group';
export { Textarea, type TextareaProps } from './components/textarea';
export { Switch, type SwitchProps } from './components/switch';
export { Toggle } from './components/toggle';
export { VisuallyHidden } from './components/visually-hidden';
export {
  DialogShell,
  DialogRoot,
  DialogTrigger,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from './components/dialog';
export { Checkbox, type CheckboxProps } from './components/checkbox';
export { Divider, type DividerProps } from './components/divider';
export { DrawerShell, DrawerPrimitive } from './components/drawer';
export {
  RequestDetailsDrawer,
  type RequestDetailsDrawerProps,
  type RequestDetailsDocument,
  type RequestDetailsField,
} from './components/request-details-drawer';
export {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
  type ResizablePanelGroupProps,
  type ResizablePanelProps,
  type ResizableHandleProps,
} from './components/resizable';
export {
  Pagination,
  type PaginationMeta,
  type PaginationLabels,
  type PaginationProps,
} from './components/pagination';
export { SortableHeader, type SortableHeaderProps } from './components/sortable-header';
export {
  StatusPill,
  StatusPillWithTooltip,
  type PillVariant,
  type StatusPillProps,
} from './components/status-pill';
export {
  TaskList,
  type TaskListAttachment,
  type TaskListItem,
  type TaskListProps,
} from './components/task-list';
export {
  ExpertProfileCard,
  type ExpertProfileCardMetadataItem,
  type ExpertProfileCardProps,
} from './components/expert-profile-card';
export {
  FolderPicker,
  FolderPickerItem,
  NewFolderRow,
  type FolderNode,
} from './components/folder-picker';

export { translateExpertAssistanceLabel } from './lib/expert-assistance-label';
