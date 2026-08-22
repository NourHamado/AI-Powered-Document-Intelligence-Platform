const DEFAULT_CHUNK_SIZE = 1500;

const DEFAULT_CHUNK_OVERLAP = 200;

export function chunkText(
  text: string,
  chunkSize: number = DEFAULT_CHUNK_SIZE,
  overlap: number = DEFAULT_CHUNK_OVERLAP
): string[] {
  const normalizedText =
    text
      .replace(/\s+/g, " ")
      .trim();

  if (!normalizedText) {
    return [];
  }

  if (overlap >= chunkSize) {
    throw new Error(
      "Chunk overlap must be smaller than chunk size."
    );
  }

  const chunks: string[] = [];

  let start = 0;

  while (
    start < normalizedText.length
  ) {
    const end = Math.min(
      start + chunkSize,
      normalizedText.length
    );

    const chunk =
      normalizedText
        .slice(start, end)
        .trim();

    if (chunk.length > 0) {
      chunks.push(chunk);
    }

    if (
      end >=
      normalizedText.length
    ) {
      break;
    }

    start =
      end - overlap;
  }

  return chunks;
}