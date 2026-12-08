export interface EkycStatusResponse {
  status: 'unverified' | 'failed' | 'in_progress' | 'verified';
}

export interface EsignCertificateResponse {
  data: {
    base64Speciment: string;
  };
  success: {
    code: string;
  };
}

export interface SignerPosition {
  lowerLeftX: number;
  lowerLeftY: number;
  upperRightX: number;
  upperRightY: number;
  page: number;
  varLocation: string;
  varReason: string;
}

export interface SendDocumentRequest {
  documentId: number;
  documentPassword?: string;
  signers: SignerPosition[];
}

export interface SendDocumentResponse {
  data: {
    orderId: string;
    requestId: string;
    orderType: 'SYSTEM' | string;
  };
}

export interface OtpRequestPayload {
  data: { orderId: string }[];
}

export interface OtpResponse {
  data: {
    orderIdBulk: string;
    token: string;
  };
}

export interface SigningRequest {
  data: {
    documentId: number;
    requestId: string;
    orderIdBulk: string;
    token: string;
    otpCode: string;
  };
}

export interface SigningResponse {
  success: {
    code: string;
    message: string;
  };
}

export interface SignaturePosition {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  page: number;
}

export interface PdfDimensions {
  originalWidth: number;
  originalHeight: number;
  displayWidth: number;
  displayHeight: number;
}

export const EKYC_STATUS = {
  unverified: 'unverified',
  failed: 'failed',
  in_progress: 'in_progress',
  verified: 'verified',
} as const;

export const ESIGN_DEFAULT_WIDTH = 200;
export const ESIGN_DEFAULT_HEIGHT = 100;

export interface UserResponse {
  data: {
    id: number;
    email: string | null;
    fullname: string | null;
    signatureLocation: string | null;
    signatureReason: string | null;
    signatureCoordinates: Array<{
      page: number;
      lowerLeftX: number;
      lowerLeftY: number;
      upperRightX: number;
      upperRightY: number;
    }>;
    enableSigningSystem: boolean;
    createdDate: string;
    deletedAt: string | null;
  } | null;
}

export type SystemSigningRequestStatus = 'REQUESTED' | 'REJECTED' | 'APPROVED';

export interface LatestSystemSigningRequestResponse {
  data: {
    id: string;
    displayId: string;
    status: SystemSigningRequestStatus;
    rejectionReason: string | null;
    submittedAt: string;
    reviewedAt: string | null;
  } | null;
}

export const SYSTEM_SIGNING_REQUEST_STATUS = {
  REQUESTED: 'REQUESTED',
  REJECTED: 'REJECTED',
  APPROVED: 'APPROVED',
} as const;
