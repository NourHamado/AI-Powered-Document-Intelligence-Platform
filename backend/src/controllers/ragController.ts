import {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  retrieveRelevantChunks,
} from "../services/ragService";

import {
  askDocumentQuestion,
} from "../services/ragChatService";


export async function searchDocument(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId =
      req.user!.sub;

    const documentId =
      req.params.id;

    const {
      query,
      limit,
    } = req.body;

    if (
      typeof query !==
      "string"
    ) {
      res.status(400).json({
        success: false,
        message:
          "Query must be a string.",
      });

      return;
    }

    const parsedLimit =
      limit === undefined
        ? 5
        : Number(limit);

    if (
      !Number.isInteger(
        parsedLimit
      ) ||
      parsedLimit < 1 ||
      parsedLimit > 20
    ) {
      res.status(400).json({
        success: false,
        message:
          "Limit must be an integer between 1 and 20.",
      });

      return;
    }

    const result =
      await retrieveRelevantChunks(
        documentId,
        userId,
        query,
        parsedLimit
      );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message ===
        "Document not found."
    ) {
      res.status(404).json({
        success: false,
        message:
          "Document not found.",
      });

      return;
    }

    if (
      error instanceof Error &&
      error.message ===
        "Document has not finished processing."
    ) {
      res.status(400).json({
        success: false,
        message:
          error.message,
      });

      return;
    }

    next(error);
  }
}

export async function askQuestion(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId =
      req.user!.sub;

    const documentId =
      req.params.id;

    const {
      question,
    } = req.body;

    if (
      typeof question !==
      "string"
    ) {
      res.status(400).json({
        success: false,
        message:
          "Question must be a string.",
      });

      return;
    }

    const result =
      await askDocumentQuestion(
        documentId,
        userId,
        question
      );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message ===
        "Document not found."
    ) {
      res.status(404).json({
        success: false,
        message:
          "Document not found.",
      });

      return;
    }

    if (
      error instanceof Error &&
      error.message ===
        "Document has not finished processing."
    ) {
      res.status(400).json({
        success: false,
        message:
          error.message,
      });

      return;
    }

    if (
      error instanceof Error &&
      (
        error.message ===
          "Question is required." ||
        error.message ===
          "Question is too long."
      )
    ) {
      res.status(400).json({
        success: false,
        message:
          error.message,
      });

      return;
    }

    next(error);
  }
}