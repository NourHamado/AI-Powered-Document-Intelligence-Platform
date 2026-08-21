import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { getOrCreateUser } from "../services/userService.js";

export async function syncUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message:
          "Authentication required.",
      });

      return;
    }

    const normalizedEmail =
      req.user.email?.trim() ||
      `${req.user.sub}@cognito.local`;

    const normalizedName =
      req.user.username?.trim() ||
      req.user.sub;

    const user = await getOrCreateUser(
      req.user.sub,
      normalizedEmail,
      normalizedName
    );

    res.locals.user = user;

    next();
  } catch (error) {
    next(error);
  }
}