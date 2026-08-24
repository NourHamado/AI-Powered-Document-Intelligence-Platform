import { prisma } from "../config/database";

export interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
  createdAt: Date;
}

export async function getRecentConversation(
  documentId: string,
  userId: string,
  limit: number = 10
): Promise<ConversationMessage[]> {
  const interactions =
    await prisma.aiInteraction.findMany({
      where: {
        documentId,
        userId,
      },

      orderBy: {
        createdAt: "desc",
      },

      take: limit,
    });

  const messages: ConversationMessage[] =
    [];

  for (
    const interaction of interactions.reverse()
  ) {
    messages.push({
      role: "user",
      content: interaction.question,
      createdAt: interaction.createdAt,
    });

    messages.push({
      role: "assistant",
      content: interaction.answer,
      createdAt: interaction.createdAt,
    });
  }

  return messages;
}

export async function saveChatInteraction(
  documentId: string,
  userId: string,
  question: string,
  answer: string
) {
  return prisma.aiInteraction.create({
    data: {
      documentId,
      userId,
      question,
      answer,
    },
  });
}

export async function getDocumentChatHistory(
  documentId: string,
  userId: string
) {
  return prisma.aiInteraction.findMany({
    where: {
      documentId,
      userId,
    },

    orderBy: {
      createdAt: "asc",
    },

    select: {
      id: true,
      documentId: true,
      question: true,
      answer: true,
      createdAt: true,
    },
  });
}