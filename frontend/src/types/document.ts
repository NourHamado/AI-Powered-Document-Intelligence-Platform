export type DocumentStatus =
  | "uploaded"
  | "processing"
  | "processed"
  | "failed";

export interface Document {
  id: string;
  userId: string;
  filename: string;
  fileUrl: string;
  status: DocumentStatus;
  fileSize: number;
  pages?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentsResponse {
  success: boolean;
  data: Document[];
}

export interface DocumentResponse {
  success: boolean;
  data: Document;
}