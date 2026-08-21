import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { accessTokenVerifier } from "../config/cognito.js";

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const authorization =
      req.headers.authorization;

    if (!authorization) {
      res.status(401).json({
        success: false,
        message:
          "Authentication required.",
      });

      return;
    }

    const [scheme, token] =
      authorization.split(" ");

    if (
      scheme !== "Bearer" ||
      !token
    ) {
      res.status(401).json({
        success: false,
        message:
          "Invalid authorization header.",
      });

      return;
    }

    const payload =
      await accessTokenVerifier.verify(
        token
      );

    req.user = {
      sub: payload.sub,
      userId: payload.sub,
      username:
        typeof payload.username ===
        "string"
          ? payload.username
          : undefined,

      email:
        typeof payload.email ===
        "string"
          ? payload.email
          : undefined,
    };

    next();
  } catch (error) {
    console.error(
      "JWT validation failed:",
      error
    );

    res.status(401).json({
      success: false,
      message:
        "Invalid or expired token.",
    });
  }
}