import { apiRequest } from "./api";

import type {
  Document,
  DocumentsResponse,
  DocumentResponse,
} from "../types/document";

export interface DocumentStats {
  total: number;
  uploaded: number;
  processing: number;
  processed: number;
  failed: number;
}

export interface SimilarChunk {
  id: string;
  documentId: string;
  content: string;
  chunkIndex: number;
  similarity: number;
}

export interface DocumentSearchData {
  documentId: string;
  query: string;
  chunks: SimilarChunk[];
}

interface DocumentSearchResponse {
  success: boolean;
  data: DocumentSearchData;
}

export async function getDocuments(): Promise<Document[]> {
  const response =
    await apiRequest<DocumentsResponse>(
      "/documents",
      {
        method: "GET",
        requiresAuth: true,
      }
    );

  return response.data;
}

export async function getDocumentById(
  id: string
): Promise<Document> {
  const response =
    await apiRequest<DocumentResponse>(
      `/documents/${id}`,
      {
        method: "GET",
        requiresAuth: true,
      }
    );

  return response.data;
}

export async function uploadDocument(
  file: File
): Promise<Document> {
  const formData =
    new FormData();

  formData.append(
    "file",
    file
  );

  const response =
    await apiRequest<DocumentResponse>(
      "/documents",
      {
        method: "POST",
        body: formData,
        requiresAuth: true,
      }
    );

  return response.data;
}

export async function deleteDocument(
  id: string
): Promise<void> {
  await apiRequest(
    `/documents/${id}`,
    {
      method: "DELETE",
      requiresAuth: true,
    }
  );
}

export function calculateDocumentStats(
  documents: Document[]
): DocumentStats {
  return {
    total: documents.length,

    uploaded:
      documents.filter(
        (document) =>
          document.status ===
          "uploaded"
      ).length,

    processing:
      documents.filter(
        (document) =>
          document.status ===
          "processing"
      ).length,

    processed:
      documents.filter(
        (document) =>
          document.status ===
          "processed"
      ).length,

    failed:
      documents.filter(
        (document) =>
          document.status ===
          "failed"
      ).length,
  };
}

export async function searchDocument(
  documentId: string,
  query: string,
  limit: number = 5
): Promise<DocumentSearchData> {
  const response =
    await apiRequest<DocumentSearchResponse>(
      `/documents/${documentId}/search`,
      {
        method: "POST",
        requiresAuth: true,
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          query,
          limit,
        }),
      }
    );

  return response.data;
}