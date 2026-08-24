import {
  Prisma,
} from "@prisma/client";

import {
  prisma,
} from "../config/database";

function vectorToSql(
  vector: number[]
): string {
  return `[${vector.join(",")}]`;
}

export async function saveChunkEmbeddings(
  chunks: Array<{
    id: string;
    embedding: number[];
  }>
): Promise<void> {
  await prisma.$transaction(
    async (transaction) => {
      for (const chunk of chunks) {
        const vector =
          vectorToSql(
            chunk.embedding
          );

        await transaction.$executeRaw(
          Prisma.sql`
            UPDATE document_chunks
            SET embedding = ${vector}::vector
            WHERE id = ${chunk.id}
          `
        );
      }
    }
  );
}