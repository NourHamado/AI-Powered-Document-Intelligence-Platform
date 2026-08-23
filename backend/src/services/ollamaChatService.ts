import {
  ollamaBaseUrl,
  ollamaChatModel,
} from "../config/ollama";

export interface OllamaMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface OllamaChatResponse {
  message?: {
    role: string;
    content: string;
  };
}

export async function generateChatResponse(
  messages: OllamaMessage[]
): Promise<string> {
  if (messages.length === 0) {
    throw new Error(
      "At least one message is required."
    );
  }

  const response = await fetch(
    `${ollamaBaseUrl}/api/chat`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: ollamaChatModel,
        messages,
        stream: false,
      }),
    }
  );

  if (!response.ok) {
    const errorText =
      await response.text();

    throw new Error(
      `Ollama chat request failed: ${response.status} ${errorText}`
    );
  }

  const data =
    (await response.json()) as OllamaChatResponse;

  const answer =
    data.message?.content?.trim();

  if (!answer) {
    throw new Error(
      "Ollama returned an empty response."
    );
  }

  return answer;
}