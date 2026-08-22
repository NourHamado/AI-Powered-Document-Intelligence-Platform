import {
  Request,
  Response,
  NextFunction,
} from "express";

import jwt from "jsonwebtoken";

import { env } from "../config/env";
import { AuthenticatedUser } from "../types/auth";

interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  iat?: number;
  exp?: number;
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authorization =
    req.headers.authorization;

  if (!authorization) {
    res.status(401).json({
      success: false,
      message: "Authentication required.",
    });

    return;
  }

  if (!authorization.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Invalid authorization format.",
    });

    return;
  }

  const token =
    authorization.substring(7);

  try {
    const decoded = jwt.verify(
      token,
      env.jwtSecret
    ) as JwtPayload;

    if (
      !decoded.sub ||
      !decoded.email ||
      !decoded.name
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid token.",
      });

      return;
    }

    const user: AuthenticatedUser = {
      sub: decoded.sub,
      email: decoded.email,
      name: decoded.name,
    };

    req.user = user;

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};