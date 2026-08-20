import { prisma } from "../config/database.js";

import type {
  CreateDocumentInput,
  AskQuestionInput,
} from "../models/document.js";

export async function getAllDocuments(
  userId: string
) {
  return prisma.document.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getDocumentById(
  id: string,
  userId: string
) {
  return prisma.document.findFirst({
    where: {
      id,
      userId,
    },
    include: {
      chunks: {
        orderBy: {
          chunkIndex: "asc",
        },
      },
      aiInteractions: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });
}

export async function createDocument(
  input: CreateDocumentInput
) {
  return prisma.document.create({
    data: {
      userId: input.userId,
      filename: input.filename,
      fileSize: input.fileSize,
      fileUrl: input.fileUrl,
      status: "uploaded",
    },
  });
}

export async function deleteDocument(
  id: string,
  userId: string
) {
  const document = await prisma.document.findFirst({
    where: {
      id,
      userId,
    },
  });

  if (!document) {
    return false;
  }

  await prisma.document.delete({
    where: {
      id: document.id,
    },
  });

  return true;
}

export async function processDocument(
  id: string,
  userId: string
) {
  const document = await prisma.document.findFirst({
    where: {
      id,
      userId,
    },
  });

  if (!document) {
    return undefined;
  }

  return prisma.document.update({
    where: {
      id: document.id,
    },
    data: {
      status: "processing",
    },
  });
}

export async function getDocumentStatus(
  id: string,
  userId: string
) {
  return prisma.document.findFirst({
    where: {
      id,
      userId,
    },
    select: {
      id: true,
      status: true,
      updatedAt: true,
    },
  });
}

export async function summarizeDocument(
  id: string,
  userId: string
) {
  const document = await prisma.document.findFirst({
    where: {
      id,
      userId,
    },
  });

  if (!document) {
    return undefined;
  }

  if (document.status !== "processed") {
    return document;
  }

  return document;
}

export async function answerDocumentQuestion(
  documentId: string,
  input: AskQuestionInput
) {
  const document = await prisma.document.findFirst({
    where: {
      id: documentId,
      userId: input.userId,
    },
  });

  if (!document) {
    return null;
  }

  const answer =
    `This is currently a placeholder answer for "${document.filename}". ` +
    `The RAG question-answering system will be implemented in a later phase.`;

  const interaction =
    await prisma.aiInteraction.create({
      data: {
        documentId: document.id,
        userId: input.userId,
        question: input.question,
        answer,
      },
    });

  return interaction;
}