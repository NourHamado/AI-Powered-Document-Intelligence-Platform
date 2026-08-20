import type { Request, Response } from "express";

import {
  answerDocumentQuestion,
  createDocument,
  deleteDocument,
  getAllDocuments,
  getDocumentById,
  getDocumentStatus,
  processDocument,
  summarizeDocument,
} from "../services/documentService.js";

export async function getDocuments(
  req: Request,
  res: Response
) {
  const userId = req.body.userId;

  const documents =
    await getAllDocuments(userId);

  res.status(200).json({
    success: true,
    data: documents,
  });
}

export async function getDocument(
  req: Request<{ id: string }>,
  res: Response
) {
  const { id } = req.params;
  const userId = req.body.userId;

  const document =
    await getDocumentById(id, userId);

  if (!document) {
    res.status(404).json({
      success: false,
      message: "Document not found.",
    });

    return;
  }

  res.status(200).json({
    success: true,
    data: document,
  });
}

export async function createDocumentHandler(
  req: Request,
  res: Response
) {
  const {
    userId,
    filename,
    fileSize,
    fileUrl,
  } = req.body;

  if (
    !userId ||
    !filename ||
    typeof fileSize !== "number"
  ) {
    res.status(400).json({
      success: false,
      message:
        "userId, filename, and fileSize are required.",
    });

    return;
  }

  const document =
    await createDocument({
      userId,
      filename,
      fileSize,
      fileUrl,
    });

  res.status(201).json({
    success: true,
    data: document,
  });
}

export async function deleteDocumentHandler(
  req: Request<{ id: string }>,
  res: Response
) {
  const { id } = req.params;
  const userId = req.body.userId;

  const deleted =
    await deleteDocument(id, userId);

  if (!deleted) {
    res.status(404).json({
      success: false,
      message: "Document not found.",
    });

    return;
  }

  res.status(204).send();
}

export async function processDocumentHandler(
  req: Request<{ id: string }>,
  res: Response
) {
  const { id } = req.params;
  const userId = req.body.userId;

  const document =
    await processDocument(id, userId);

  if (!document) {
    res.status(404).json({
      success: false,
      message: "Document not found.",
    });

    return;
  }

  res.status(202).json({
    success: true,
    message:
      "Document processing started.",
    data: document,
  });
}

export async function getDocumentStatusHandler(
  req: Request<{ id: string }>,
  res: Response
) {
  const { id } = req.params;
  const userId = req.body.userId;

  const document =
    await getDocumentStatus(id, userId);

  if (!document) {
    res.status(404).json({
      success: false,
      message: "Document not found.",
    });

    return;
  }

  res.status(200).json({
    success: true,
    data: document,
  });
}

export async function summarizeDocumentHandler(
  req: Request<{ id: string }>,
  res: Response
) {
  const { id } = req.params;
  const userId = req.body.userId;

  const document =
    await summarizeDocument(id, userId);

  if (!document) {
    res.status(404).json({
      success: false,
      message: "Document not found.",
    });

    return;
  }

  res.status(200).json({
    success: true,
    data: document,
  });
}

export async function askDocumentQuestion(
  req: Request<{ id: string }>,
  res: Response
) {
  const { id } = req.params;

  const {
    userId,
    question,
  } = req.body;

  if (!userId || !question) {
    res.status(400).json({
      success: false,
      message:
        "userId and question are required.",
    });

    return;
  }

  const interaction =
    await answerDocumentQuestion(
      id,
      {
        userId,
        question,
      }
    );

  if (!interaction) {
    res.status(404).json({
      success: false,
      message: "Document not found.",
    });

    return;
  }

  res.status(200).json({
    success: true,
    data: interaction,
  });
}