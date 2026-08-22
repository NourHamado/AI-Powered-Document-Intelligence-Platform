export type DocumentStatus =
  | "uploaded"
  | "processing"
  | "processed"
  | "failed";

export interface Document {
  id: string;
  filename: string;
  fileUrl: string;
  fileSize: number;
  status: DocumentStatus;
  createdAt: string;
  updatedAt: string;
}