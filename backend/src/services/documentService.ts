import {
  prisma,
} from "../config/database";

export async function getDocumentsForUser(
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

export async function getDocumentForUser(
  documentId: string,
  userId: string
) {
  return prisma.document.findFirst({
    where: {
      id: documentId,
      userId,
    },
  });
}

export async function createDocument(
  userId: string,
  filename: string,
  fileUrl: string,
  fileSize: number
) {
  return prisma.document.create({
    data: {
      userId,
      filename,
      fileUrl,
      fileSize,
      status: "uploaded",
    },
  });
}

export async function deleteDocumentForUser(
  documentId: string,
  userId: string
) {
  return prisma.document.deleteMany({
    where: {
      id: documentId,
      userId,
    },
  });
}