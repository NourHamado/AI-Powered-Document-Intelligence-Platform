import {
  Request,
  Response,
  NextFunction,
} from "express";

import multer from "multer";

export function errorMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error(error);

  if (
    error instanceof multer.MulterError
  ) {
    if (
      error.code ===
      "LIMIT_FILE_SIZE"
    ) {
      res.status(400).json({
        success: false,
        message:
          "File is too large. Maximum size is 10 MB.",
      });

      return;
    }

    res.status(400).json({
      success: false,
      message:
        error.message,
    });

    return;
  }

  if (
    error instanceof Error
  ) {
    if (
      error.message ===
      "Only PDF files are allowed."
    ) {
      res.status(400).json({
        success: false,
        message:
          error.message,
      });

      return;
    }

    res.status(500).json({
      success: false,
      message:
        error.message,
    });

    return;
  }

  res.status(500).json({
    success: false,
    message:
      "An unexpected error occurred.",
  });
}