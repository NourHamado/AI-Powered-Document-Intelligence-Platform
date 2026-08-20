export type DocumentStatus =
  | "processed"
  | "processing"
  | "failed";

export interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
  status: DocumentStatus;
  pages: number;
  summary: string;
}