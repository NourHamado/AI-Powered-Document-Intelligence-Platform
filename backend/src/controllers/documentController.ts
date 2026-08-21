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
  _req: Request,
  res: Response
) {
  const user = res.locals.user;

  const documents =
    await getAllDocuments(user.id);

  res.status(200).json({
    success: true,
    data: documents,
  });
}

export async function getDocument(
  req: Request,
  res: Response
) {
  const user = res.locals.user;

  const { id } = req.params as { id: string };

  const document =
    await getDocumentById(
      id,
      user.id
    );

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
  const user = res.locals.user;

  const {
    filename,
    fileSize,
    fileUrl,
  } = req.body;

  if (
    !filename ||
    typeof fileSize !== "number"
  ) {
    res.status(400).json({
      success: false,
      message:
        "filename and fileSize are required.",
    });

    return;
  }

  const document =
    await createDocument(
      user.id,
      {
        filename,
        fileSize,
        fileUrl,
      }
    );

  res.status(201).json({
    success: true,
    data: document,
  });
}

export async function deleteDocumentHandler(
  req: Request,
  res: Response
) {
  const user = res.locals.user;

  const { id } = req.params as { id: string };

  const deleted =
    await deleteDocument(
      id,
      user.id
    );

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
  req: Request,
  res: Response
) {
  const user = res.locals.user;

  const { id } = req.params as { id: string };

  const document =
    await processDocument(
      id,
      user.id
    );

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
  req: Request,
  res: Response
) {
  const user = res.locals.user;

  const { id } = req.params as { id: string };

  const document =
    await getDocumentStatus(
      id,
      user.id
    );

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
  req: Request,
  res: Response
) {
  const user = res.locals.user;

  const { id } = req.params as { id: string };

  const document =
    await summarizeDocument(
      id,
      user.id
    );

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
  req: Request,
  res: Response
) {
  const user = res.locals.user;

  const { question } = req.body;

  if (!question) {
    res.status(400).json({
      success: false,
      message: "Question is required.",
    });

    return;
  }

  const { id } = req.params as { id: string };

  const interaction =
    await answerDocumentQuestion(
      id,
      user.id,
      question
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