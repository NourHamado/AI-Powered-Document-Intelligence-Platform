import {
  createEmbedding,
} from "./ollamaService";

export async function generateEmbedding(
  text: string
): Promise<number[]> {
  if (!text.trim()) {
    throw new Error(
      "Cannot create an embedding from empty text."
    );
  }

  return createEmbedding(text);
}

export async function createEmbeddings(
  texts: string[]
): Promise<number[][]> {
  if (texts.length === 0) {
    return [];
  }

  return Promise.all(
    texts.map(
      (text) =>
        generateEmbedding(text)
    )
  );
}