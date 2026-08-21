export type DocumentStatus =
  | "uploaded"
  | "processing"
  | "processed"
  | "failed";

export interface CreateDocumentInput {
  filename: string;
  fileSize: number;
  fileUrl?: string;
}

export interface AskQuestionInput {
  userId: string;
  question: string;
}