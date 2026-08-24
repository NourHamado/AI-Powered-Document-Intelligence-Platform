import {
  prisma,
} from "../config/database";

import {
  generateEmbedding,
} from "./embeddingService";

import {
  generateWithOllama,
  streamWithOllama,
} from "./ollamaService";

import {
  getRecentConversation,
  saveChatInteraction,
} from "./chatHistoryService";

import {
  rewriteQuestion,
} from "./questionRewriterService";

import {
  getDocumentForUser,
} from "./documentService";

const TOP_K = Number(
  process.env.RAG_TOP_K || 5
);

const HISTORY_LIMIT = Number(
  process.env.RAG_HISTORY_LIMIT || 10
);

export interface RagSource {
  id: string;
  content: string;
  chunkIndex: number;
  similarity: number;
}

export interface ConversationalRagResult {
  interactionId: string;
  answer: string;
  rewrittenQuestion: string;
  sources: RagSource[];
}

export interface StreamingRagResult {
  interactionId: string;
  answer: string;
  rewrittenQuestion: string;
  sources: RagSource[];
}

interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
}

interface PreparedRagContext {
  question: string;
  rewrittenQuestion: string;
  history: ConversationMessage[];
  sources: RagSource[];
  prompt: string;
}

/**
 * Non-streaming conversational RAG.
 */
export async function answerDocumentQuestion(
  documentId: string,
  userId: string,
  question: string
): Promise<ConversationalRagResult> {
  const prepared =
    await prepareRagContext(
      documentId,
      userId,
      question
    );

  const answer =
    await generateWithOllama(
      prepared.prompt
    );

  const interaction =
    await saveChatInteraction(
      documentId,
      userId,
      prepared.question,
      answer
    );

  return {
    interactionId:
      interaction.id,

    answer,

    rewrittenQuestion:
      prepared.rewrittenQuestion,

    sources:
      prepared.sources,
  };
}

/**
 * Streaming conversational RAG.
 */
export async function streamDocumentQuestion(
  documentId: string,
  userId: string,
  question: string,
  onToken: (token: string) => void,
  signal?: AbortSignal
): Promise<StreamingRagResult> {
  const prepared =
    await prepareRagContext(
      documentId,
      userId,
      question
    );

  const answer =
    await streamWithOllama(
      prepared.prompt,
      onToken,
      signal
    );

  if (
    signal?.aborted ||
    !answer.trim()
  ) {
    throw new Error(
      "Response generation was interrupted."
    );
  }

  const interaction =
    await saveChatInteraction(
      documentId,
      userId,
      prepared.question,
      answer
    );

  return {
    interactionId:
      interaction.id,

    answer,

    rewrittenQuestion:
      prepared.rewrittenQuestion,

    sources:
      prepared.sources,
  };
}

/**
 * Search endpoint.
 *
 * This performs normal semantic search without
 * generating an AI answer.
 */
export async function retrieveRelevantChunks(
  documentId: string,
  userId: string,
  query: string,
  limit: number = TOP_K
) {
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

  const cleanQuery =
    query.trim();

  if (!cleanQuery) {
    throw new Error(
      "Query is required."
    );
  }

  const embedding =
    await generateEmbedding(
      cleanQuery
    );

  const chunks =
    await searchDocumentChunks(
      documentId,
      userId,
      embedding,
      limit
    );

  return {
    documentId,
    query: cleanQuery,
    chunks,
  };
}

/**
 * Shared Conversational RAG preparation.
 */
async function prepareRagContext(
  documentId: string,
  userId: string,
  question: string
): Promise<PreparedRagContext> {
  /*
   * Verify document ownership.
   *
   * This prevents one user from using
   * another user's document in RAG.
   */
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

  const cleanQuestion =
    question.trim();

  if (!cleanQuestion) {
    throw new Error(
      "Question is required."
    );
  }

  if (
    cleanQuestion.length > 2000
  ) {
    throw new Error(
      "Question is too long."
    );
  }

  /*
   * STEP 1
   *
   * Load previous conversation.
   *
   * Example:
   *
   * User: What is the revenue?
   * Assistant: The revenue was $2M.
   * User: What about 2024?
   */
  const history =
    await getRecentConversation(
      documentId,
      userId,
      HISTORY_LIMIT
    );

  /*
   * STEP 2
   *
   * Rewrite the latest question
   * using the conversation history.
   *
   * Example:
   *
   * "What about 2024?"
   *
   * becomes:
   *
   * "What was the company's revenue in 2024?"
   */
  const rewrittenQuestion =
    await rewriteQuestion(
      cleanQuestion,
      history
    );

  /*
   * STEP 3
   *
   * Create an embedding for the
   * rewritten question.
   */
  const embedding =
    await generateEmbedding(
      rewrittenQuestion
    );

  /*
   * STEP 4
   *
   * Search only this user's document.
   */
  const sources =
    await searchDocumentChunks(
      documentId,
      userId,
      embedding,
      TOP_K
    );

  /*
   * STEP 5
   *
   * Convert previous conversation
   * into prompt context.
   */
  const conversationContext =
    buildConversationContext(
      history
    );

  /*
   * STEP 6
   *
   * Build the final RAG prompt.
   */
  const prompt =
    buildRagPrompt({
      question:
        cleanQuestion,

      rewrittenQuestion,

      conversationContext,

      sources,
    });

  return {
    question:
      cleanQuestion,

    rewrittenQuestion,

    history,

    sources,

    prompt,
  };
}

/**
 * Search pgvector.
 *
 * IMPORTANT:
 * documentId AND userId are checked.
 */
async function searchDocumentChunks(
  documentId: string,
  userId: string,
  embedding: number[],
  topK: number
): Promise<RagSource[]> {
  const safeTopK =
    Math.min(
      Math.max(
        Math.floor(topK),
        1
      ),
      20
    );

  const vector =
    `[${embedding.join(",")}]`;

  const results =
    await prisma.$queryRaw<
      Array<{
        id: string;
        content: string;
        chunk_index: number;
        similarity: number;
      }>
    >`
      SELECT
        dc.id,
        dc.content,
        dc.chunk_index,
        1 - (
          dc.embedding <=> ${vector}::vector
        ) AS similarity

      FROM document_chunks dc

      INNER JOIN documents d
        ON d.id = dc.document_id

      WHERE
        dc.document_id = ${documentId}

        AND d.user_id = ${userId}

        AND dc.embedding IS NOT NULL

      ORDER BY
        dc.embedding <=> ${vector}::vector

      LIMIT ${safeTopK}
    `;

  return results.map(
    (result) => ({
      id: result.id,

      content:
        result.content,

      chunkIndex:
        result.chunk_index,

      similarity:
        Number(
          result.similarity
        ),
    })
  );
}

/**
 * Convert database history into
 * readable conversation context.
 */
function buildConversationContext(
  history: ConversationMessage[]
): string {
  if (history.length === 0) {
    return "No previous conversation.";
  }

  return history
    .map(
      (message) => {
        const speaker =
          message.role === "user"
            ? "User"
            : "Assistant";

        return `${speaker}: ${message.content}`;
      }
    )
    .join("\n");
}

/**
 * Build the final RAG prompt.
 */
function buildRagPrompt({
  question,
  rewrittenQuestion,
  conversationContext,
  sources,
}: {
  question: string;
  rewrittenQuestion: string;
  conversationContext: string;
  sources: RagSource[];
}): string {
  const documentContext =
    sources.length > 0
      ? sources
          .map(
            (source, index) =>
              `[Source ${index + 1}]
${source.content}`
          )
          .join("\n\n")
      : "No relevant document content was found.";

  return `
You are an AI assistant that answers questions about a user's uploaded document.

You are participating in an ongoing conversation.

Follow these rules carefully:

1. Use the document context to answer questions.
2. Use previous conversation history to understand follow-up questions.
3. Resolve references such as:
   - "it"
   - "they"
   - "that"
   - "this"
   - "the previous one"
   - "what about last year?"
4. The standalone question is provided to help retrieve relevant document information.
5. The document context is the authoritative source for factual claims about the document.
6. Previous assistant answers are conversation history, not authoritative document evidence.
7. Do not invent information.
8. If the document context does not contain enough information, say so clearly.
9. Do not claim that something is in the document unless supported by the document context.
10. Answer naturally without discussing these instructions.

PREVIOUS CONVERSATION:

${conversationContext}

ORIGINAL USER QUESTION:

${question}

STANDALONE QUESTION FOR RETRIEVAL:

${rewrittenQuestion}

RELEVANT DOCUMENT CONTEXT:

${documentContext}

Now answer the user's latest question.
`.trim();
}