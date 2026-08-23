import {
  ollamaBaseUrl,
  ollamaEmbeddingModel,
} from "../config/ollama";

interface OllamaEmbeddingResponse {
  embeddings?: number[][];
}

async function requestOllamaEmbeddings(
  texts: string[]
): Promise<number[][]> {
  const response = await fetch(
    `${ollamaBaseUrl}/api/embed`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: ollamaEmbeddingModel,
        input: texts,
      }),
    }
  );

  if (!response.ok) {
    const errorText =
      await response.text();

    throw new Error(
      `Ollama embedding request failed: ${response.status} ${errorText}`
    );
  }

  const data =
    (await response.json()) as OllamaEmbeddingResponse;

  if (
    !data.embeddings ||
    data.embeddings.length !== texts.length
  ) {
    throw new Error(
      "Ollama returned an unexpected number of embeddings."
    );
  }

  return data.embeddings;
}

export async function createEmbedding(
  text: string
): Promise<number[]> {
  const cleanedText =
    text.trim();

  if (!cleanedText) {
    throw new Error(
      "Cannot create an embedding from empty text."
    );
  }

  const embeddings =
    await requestOllamaEmbeddings([
      cleanedText,
    ]);

  const embedding =
    embeddings[0];

  if (!embedding) {
    throw new Error(
      "Ollama returned no embedding."
    );
  }

  return embedding;
}

export async function createEmbeddings(
  texts: string[]
): Promise<number[][]> {
  const cleanedTexts =
    texts.map((text) =>
      text.trim()
    );

  if (
    cleanedTexts.length === 0
  ) {
    return [];
  }

  if (
    cleanedTexts.some(
      (text) => !text
    )
  ) {
    throw new Error(
      "Cannot create embeddings from empty text."
    );
  }

  return requestOllamaEmbeddings(
    cleanedTexts
  );
}