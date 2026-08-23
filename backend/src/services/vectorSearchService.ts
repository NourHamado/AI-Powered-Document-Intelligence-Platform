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

export async function saveChunkEmbedding(
  chunkId: string,
  embedding: number[]
): Promise<void> {
  const vector =
    vectorToSql(embedding);

  await prisma.$executeRaw(
    Prisma.sql`
      UPDATE document_chunks
      SET embedding = ${vector}::vector
      WHERE id = ${chunkId}
    `
  );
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

export interface SimilarChunk {
  id: string;
  documentId: string;
  content: string;
  chunkIndex: number;
  similarity: number;
}

export async function searchSimilarChunks(
  documentId: string,
  userId: string,
  queryEmbedding: number[],
  limit: number = 5
): Promise<SimilarChunk[]> {
  const safeLimit =
    Math.min(
      Math.max(
        Math.floor(limit),
        1
      ),
      20
    );

  const vector =
    vectorToSql(
      queryEmbedding
    );

  const results =
    await prisma.$queryRaw<
      SimilarChunk[]
    >(
      Prisma.sql`
        SELECT
          dc.id,
          dc.document_id AS "documentId",
          dc.content,
          dc.chunk_index AS "chunkIndex",
          1 - (
            dc.embedding <=> ${vector}::vector
          ) AS similarity
        FROM document_chunks dc
        INNER JOIN documents d
          ON d.id = dc.document_id
        WHERE dc.document_id = ${documentId}
          AND d.user_id = ${userId}
          AND dc.embedding IS NOT NULL
        ORDER BY
          dc.embedding <=> ${vector}::vector
        LIMIT ${safeLimit}
      `
    );

  return results.map(
    (result) => ({
      ...result,
      similarity:
        Number(
          result.similarity
        ),
    })
  );
}