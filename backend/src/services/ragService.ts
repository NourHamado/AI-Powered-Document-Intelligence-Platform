import {
  createEmbedding,
} from "./embeddingService";

import {
  searchSimilarChunks,
  SimilarChunk,
} from "./vectorSearchService";

import {
  getDocumentForUser,
} from "./documentService";

export interface RAGSearchResult {
  documentId: string;
  query: string;
  chunks: SimilarChunk[];
}

export async function retrieveRelevantChunks(
  documentId: string,
  userId: string,
  query: string,
  limit: number = 5
): Promise<RAGSearchResult> {
  const document =
    await getDocumentForUser(
      documentId,
      userId
    );

  if (!document) {
    throw new Error(
      "Document not found."
    );
  }

  if (
    document.status !==
    "processed"
  ) {
    throw new Error(
      "Document has not finished processing."
    );
  }

  const cleanedQuery =
    query.trim();

  if (!cleanedQuery) {
    throw new Error(
      "Search query is required."
    );
  }

  const queryEmbedding =
    await createEmbedding(
      cleanedQuery
    );

  const chunks =
    await searchSimilarChunks(
      documentId,
      userId,
      queryEmbedding,
      limit
    );

  return {
    documentId,
    query: cleanedQuery,
    chunks,
  };
}