import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const main = async () => {
  const passwordHash =
    await bcrypt.hash(
      "DevelopmentPassword123!",
      12
    );

  const user =
    await prisma.user.upsert({
      where: {
        email: "development@example.com",
      },
      update: {
        passwordHash,
      },
      create: {
        email: "development@example.com",
        name: "Development User",
        passwordHash,
      },
    });

  console.log(
    "Development user created:",
    user.email
  );
};

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });