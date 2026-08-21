import { request } from "./api";
import type { Document } from "../types/document";

interface ApiDocument {
  id: string;
  filename: string;
  fileUrl: string | null;
  status: string;
  fileSize: number;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

function mapDocument(
  document: ApiDocument
): Document {
  return {
    id: document.id,
    name: document.filename,
    type: "PDF",
    size: document.fileSize,
    uploadedAt: document.createdAt,
    status:
      document.status === "processed" ||
      document.status === "processing" ||
      document.status === "failed"
        ? document.status
        : "processing",
    pages: 0,
    summary: "",
  };
}

export async function getDocuments() {
  const response =
    await request<ApiResponse<ApiDocument[]>>(
      "/api/documents"
    );

  return response.data.map(mapDocument);
}

export async function getDocumentById(
  id: string
) {
  const response =
    await request<ApiResponse<ApiDocument>>(
      `/api/documents/${id}`
    );

  return mapDocument(response.data);
}

export async function createDocument(
  filename: string,
  fileSize: number
) {
  const response =
    await request<ApiResponse<ApiDocument>>(
      "/api/documents",
      {
        method: "POST",

        body: JSON.stringify({
          filename,
          fileSize,
        }),
      }
    );

  return mapDocument(response.data);
}

export async function deleteDocument(
  id: string
) {
  await request(
    `/api/documents/${id}`,
    {
      method: "DELETE",
    }
  );
}