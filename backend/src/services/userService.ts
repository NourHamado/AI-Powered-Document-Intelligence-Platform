import { prisma } from "../config/database.js";

export async function getOrCreateUser(
  cognitoSub: string,
  email: string,
  name: string
) {
  const existingBySub =
    await prisma.user.findUnique({
      where: {
        cognitoSub,
      },
    });

  if (existingBySub) {
    return prisma.user.update({
      where: {
        id: existingBySub.id,
      },
      data: {
        email,
        name,
      },
    });
  }

  const existingByEmail =
    await prisma.user.findUnique({
      where: {
        email,
      },
    });

  if (existingByEmail) {
    return prisma.user.update({
      where: {
        id: existingByEmail.id,
      },
      data: {
        cognitoSub,
        name,
      },
    });
  }

  return prisma.user.create({
    data: {
      cognitoSub,
      email,
      name,
    },
  });
}