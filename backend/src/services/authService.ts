import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { prisma } from "../config/database";
import { env } from "../config/env";
import { AuthenticatedUser } from "../types/auth";

interface SignupInput {
  name: string;
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

const normalizeEmail = (email: string): string => {
  return email.trim().toLowerCase();
};

const createToken = (
  user: AuthenticatedUser
): string => {
  return jwt.sign(
    {
      sub: user.sub,
      email: user.email,
      name: user.name,
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
    }
  );
};

export const authService = {
  async signup(input: SignupInput) {
    const email = normalizeEmail(input.email);

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      throw new Error("EMAIL_ALREADY_EXISTS");
    }

    const passwordHash = await bcrypt.hash(
      input.password,
      12
    );

    const user = await prisma.user.create({
      data: {
        name: input.name.trim(),
        email,
        passwordHash,
      },
    });

    const authenticatedUser: AuthenticatedUser = {
      sub: user.id,
      email: user.email,
      name: user.name,
    };

    const token = createToken(authenticatedUser);

    return {
      user: authenticatedUser,
      token,
    };
  },

  async login(input: LoginInput) {
    const email = normalizeEmail(input.email);

    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const passwordMatches =
      await bcrypt.compare(
        input.password,
        user.passwordHash
      );

    if (!passwordMatches) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const authenticatedUser: AuthenticatedUser = {
      sub: user.id,
      email: user.email,
      name: user.name,
    };

    const token = createToken(authenticatedUser);

    return {
      user: authenticatedUser,
      token,
    };
  },

  async getUserById(userId: string) {
    return prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
      },
    });
  },
};