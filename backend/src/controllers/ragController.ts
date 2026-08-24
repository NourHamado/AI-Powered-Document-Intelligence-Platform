import {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  retrieveRelevantChunks,
  answerDocumentQuestion,
} from "../services/ragService";

export async function searchDocument(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.sub;
    const documentId = req.params.id;

    const {
      query,
      limit,
    } = req.body;

    if (typeof query !== "string" || !query.trim()) {
      res.status(400).json({
        success: false,
        message: "Query is required.",
      });

      return;
    }

    const parsedLimit =
      limit === undefined
        ? 5
        : Number(limit);

    if (
      !Number.isInteger(parsedLimit) ||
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

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Document not found."
    ) {
      res.status(404).json({
        success: false,
        message: "Document not found.",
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
        message: error.message,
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
    const userId = req.user!.sub;
    const documentId = req.params.id;

    const {
      question,
    } = req.body;

    if (
      typeof question !== "string" ||
      !question.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Question is required.",
      });

      return;
    }

    const result =
      await answerDocumentQuestion(
        documentId,
        userId,
        question
      );

    res.status(200).json({
      success: true,

      data: {
        interactionId:
          result.interactionId,

        answer:
          result.answer,

        rewrittenQuestion:
          result.rewrittenQuestion,

        sources:
          result.sources,
      },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Document not found."
    ) {
      res.status(404).json({
        success: false,
        message: "Document not found.",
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
        message: error.message,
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
        message: error.message,
      });

      return;
    }

    next(error);
  }
}