import fs from "fs/promises";
import path from "path";
import pdfParse from "pdf-parse";

import { prisma } from "../config/database";
import { chunkText } from "../utils/chunkText";

export async function processDocument(
  documentId: string
): Promise<void> {
  const document =
    await prisma.document.findUnique({
      where: {
        id: documentId,
      },
    });

  if (!document) {
    throw new Error(
      "Document not found."
    );
  }

  try {
    await prisma.document.update({
      where: {
        id: documentId,
      },
      data: {
        status: "processing",
      },
    });

    const filePath =
      path.resolve(
        process.cwd(),
        document.fileUrl
      );

    const fileBuffer =
      await fs.readFile(
        filePath
      );

    const pdf =
      await pdfParse(
        fileBuffer
      );

    const extractedText =
      pdf.text.trim();

    if (!extractedText) {
      throw new Error(
        "No readable text was found in the PDF."
      );
    }

    const chunks =
      chunkText(
        extractedText
      );

    if (chunks.length === 0) {
      throw new Error(
        "Unable to create document chunks."
      );
    }

    await prisma.$transaction(
      async (transaction) => {
        await transaction.documentChunk.deleteMany(
          {
            where: {
              documentId,
            },
          }
        );

        await transaction.documentChunk.createMany(
          {
            data: chunks.map(
              (
                content,
                index
              ) => ({
                documentId,
                content,
                chunkIndex:
                  index,
              })
            ),
          }
        );

        await transaction.document.update(
          {
            where: {
              id: documentId,
            },
            data: {
              status:
                "processed",
            },
          }
        );
      }
    );
  } catch (error) {
    await prisma.document.update({
      where: {
        id: documentId,
      },
      data: {
        status: "failed",
      },
    });

    throw error;
  }
}