import {
  SimilarChunk,
} from "./vectorSearchService";

export function buildRagSystemPrompt(): string {
  return `
You are an AI assistant that answers questions about a user's uploaded document.

You must follow these rules:

1. Answer using the provided document context.
2. Do not invent information that is not supported by the context.
3. If the answer cannot be found in the provided context, clearly say that the information was not found in the document.
4. Do not claim that you accessed information that was not provided.
5. Be concise but useful.
6. When appropriate, explain which part of the document supports your answer.

The document context will be provided with the user's question.
`.trim();
}

export function buildRagUserPrompt(
  question: string,
  chunks: SimilarChunk[]
): string {
  const context = chunks
    .map(
      (chunk, index) =>
        `--- Document Chunk ${index + 1} ---
${chunk.content}`
    )
    .join("\n\n");

  return `
DOCUMENT CONTEXT:

${context}

END DOCUMENT CONTEXT.

USER QUESTION:

${question}

Answer the user's question using only the document context above.
If the context does not contain enough information to answer the question, say so clearly.
`.trim();
}