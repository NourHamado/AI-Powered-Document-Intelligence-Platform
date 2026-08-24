import {
  generateWithOllama,
} from "./ollamaService.js";

import {
  ConversationMessage,
} from "./chatHistoryService";

export async function rewriteQuestion(
  question: string,
  history: ConversationMessage[]
): Promise<string> {
  if (history.length === 0) {
    return question;
  }

  const conversation =
    history
      .map((message) => {
        const speaker =
          message.role === "user"
            ? "User"
            : "Assistant";

        return `${speaker}: ${message.content}`;
      })
      .join("\n");

  const prompt = `
You are a question rewriting system for a document question-answering application.

Your job is to rewrite the user's latest question into a standalone question that can be searched against a document.

Rules:

1. Preserve the meaning of the user's question.
2. Use the previous conversation to resolve pronouns and references.
3. Do not answer the question.
4. Do not add information that is not present in the conversation.
5. Return ONLY the rewritten standalone question.
6. If the question is already standalone, return it unchanged.

Previous conversation:

${conversation}

Latest user question:

${question}

Standalone question:
`;

  const rewritten =
    await generateWithOllama(prompt);

  return cleanRewrittenQuestion(
    rewritten,
    question
  );
}

function cleanRewrittenQuestion(
  rewritten: string,
  original: string
): string {
  let result = rewritten.trim();

  result = result.replace(
    /^["']|["']$/g,
    ""
  );

  result = result.replace(
    /^(standalone question:|rewritten question:)\s*/i,
    ""
  );

  if (!result) {
    return original;
  }

  return result.trim();
}