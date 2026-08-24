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

export interface AIChatSource {
  id: string;
  documentId: string;
  content: string;
  chunkIndex: number;
  similarity: number;
}

export interface AIChatResult {
  question: string;
  answer: string;
  sources: AIChatSource[];
  interactionId: string;
}

export interface ChatHistoryItem {
  id: string;
  documentId: string;
  question: string;
  answer: string;
  createdAt: string;
}

export interface StreamChatCallbacks {
  onStart?: () => void;

  onToken?: (
    token: string
  ) => void;

  onComplete?: (data: {
    interactionId: string;
    rewrittenQuestion: string;
    sources: AIChatSource[];
  }) => void;

  onError?: (
    message: string
  ) => void;
}

interface DocumentSearchResponse {
  success: boolean;
  data: DocumentSearchData;
}

interface AskQuestionResponse {
  success: boolean;

  data: {
    interactionId: string;
    answer: string;
    rewrittenQuestion: string;
    sources: AIChatSource[];
  };
}

interface ChatHistoryResponse {
  success: boolean;
  data: ChatHistoryItem[];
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

export async function askDocumentQuestion(
  documentId: string,
  question: string
) {
  const response =
    await apiRequest<AskQuestionResponse>(
      `/documents/${documentId}/questions`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          question,
        }),

        requiresAuth: true,
      }
    );

  return response.data;
}

export async function getDocumentChatHistory(
  documentId: string
): Promise<ChatHistoryItem[]> {
  const response =
    await apiRequest<ChatHistoryResponse>(
      `/documents/${documentId}/chat`,
      {
        method: "GET",
        requiresAuth: true,
      }
    );

  return response.data;
}

export async function streamDocumentQuestion(
  documentId: string,
  question: string,
  callbacks: StreamChatCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const token =
    localStorage.getItem("auth_token");

  if (!token) {
    throw new Error(
      "Authentication required."
    );
  }

  const response =
    await fetch(
      `${
        import.meta.env.VITE_API_URL
      }/documents/${documentId}/questions/stream`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },

        body: JSON.stringify({
          question,
        }),

        signal,
      }
    );

  if (!response.ok) {
    let message =
      "Unable to start AI response.";

    try {
      const error =
        await response.json();

      message =
        error.message ||
        message;
    } catch {
      // Ignore JSON parsing errors.
    }

    throw new Error(message);
  }

  if (!response.body) {
    throw new Error(
      "Streaming is not supported by this browser."
    );
  }

  const reader =
    response.body.getReader();

  const decoder =
    new TextDecoder();

  let buffer = "";

  try {
    while (true) {
      const {
        value,
        done,
      } = await reader.read();

      if (done) {
        break;
      }

      buffer += decoder.decode(
        value,
        {
          stream: true,
        }
      );

      const events =
        buffer.split("\n\n");

      buffer =
        events.pop() || "";

      for (
        const event of events
      ) {
        processSseEvent(
          event,
          callbacks
        );
      }
    }

    if (buffer.trim()) {
      processSseEvent(
        buffer,
        callbacks
      );
    }
  } finally {
    reader.releaseLock();
  }
}

function processSseEvent(
  event: string,
  callbacks: StreamChatCallbacks
): void {
  const lines =
    event.split("\n");

  const dataLines =
    lines
      .filter((line) =>
        line.startsWith("data:")
      )
      .map((line) =>
        line.slice(5).trim()
      );

  if (dataLines.length === 0) {
    return;
  }

  const dataText =
    dataLines.join("\n");

  let data: any;

  try {
    data =
      JSON.parse(dataText);
  } catch {
    return;
  }

  switch (data.type) {
    case "start":
      callbacks.onStart?.();
      break;

    case "token":
      callbacks.onToken?.(
        data.content || ""
      );
      break;

    case "complete":
      callbacks.onComplete?.({
        interactionId:
          data.interactionId,

        rewrittenQuestion:
          data.rewrittenQuestion,

        sources:
          data.sources || [],
      });
      break;

    case "error":
      callbacks.onError?.(
        data.message ||
          "AI generation failed."
      );
      break;
  }
}