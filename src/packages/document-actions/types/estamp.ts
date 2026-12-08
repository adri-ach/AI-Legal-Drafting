export interface StampPosition {
  id: number;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface StampPageDetail {
  visLLX: number;
  visLLY: number;
  visURX: number;
  visURY: number;
  visSignaturePage: number;
}

export interface StampFormValues {
  documentType: string;
  documentName: string;
  documentNumber: string;
  documentDate: string;
  identityType: string;
  identityNumber: string;
  identityName: string;
  location: string;
}

export interface SubmitStampRequest {
  documentId: string;
  documentPassword?: string;
  documentType: string;
  documentNumber: string;
  documentDate: string;
  identityType: string;
  identityNumber: string;
  identityName: string;
  location: string;
  documentName: string;
  pageDetails: StampPageDetail[];
}

export interface IdentityType {
  id: string;
  code: string;
  name: string;
}

export interface StampDocumentType {
  id: string;
  name: string;
}
