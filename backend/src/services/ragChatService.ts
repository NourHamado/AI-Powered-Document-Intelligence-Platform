import {
  prisma,
} from "../config/database";

import {
  createEmbedding,
} from "./embeddingService";

import {
  searchSimilarChunks,
  SimilarChunk,
} from "./vectorSearchService";

import {
  generateChatResponse,
} from "./ollamaChatService";

import {
  buildRagSystemPrompt,
  buildRagUserPrompt,
} from "./ragPromptService";

import {
  getDocumentForUser,
} from "./documentService";

export interface RAGChatResult {
  question: string;
  answer: string;
  sources: SimilarChunk[];
  interactionId: string;
}

export async function askDocumentQuestion(
  documentId: string,
  userId: string,
  question: string
): Promise<RAGChatResult> {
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

  const cleanedQuestion =
    question.trim();

  if (!cleanedQuestion) {
    throw new Error(
      "Question is required."
    );
  }

  if (
    cleanedQuestion.length > 2000
  ) {
    throw new Error(
      "Question is too long."
    );
  }

  /*
   * Step 1:
   * Convert the user's question into
   * an embedding using Ollama.
   */
  const questionEmbedding =
    await createEmbedding(
      cleanedQuestion
    );

  /*
   * Step 2:
   * Search pgvector for the most
   * relevant document chunks.
   */
  const sources =
    await searchSimilarChunks(
      documentId,
      userId,
      questionEmbedding,
      5
    );

  /*
   * Step 3:
   * Build the RAG prompt.
   */
  const systemPrompt =
    buildRagSystemPrompt();

  const userPrompt =
    buildRagUserPrompt(
      cleanedQuestion,
      sources
    );

  /*
   * Step 4:
   * Send the question + retrieved
   * context to the local Ollama LLM.
   */
  const answer =
    await generateChatResponse([
      {
        role: "system",
        content:
          systemPrompt,
      },
      {
        role: "user",
        content:
          userPrompt,
      },
    ]);

  /*
   * Step 5:
   * Save the interaction.
   */
  const interaction =
    await prisma.aiInteraction.create(
      {
        data: {
          documentId,
          userId,
          question:
            cleanedQuestion,
          answer,
        },
      }
    );

  return {
    question:
      cleanedQuestion,
    answer,
    sources,
    interactionId:
      interaction.id,
  };
}