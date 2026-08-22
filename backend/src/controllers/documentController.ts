import {
  Request,
  Response,
  NextFunction,
} from "express";

import fs from "fs/promises";
import path from "path";

import {
  createDocument,
  deleteDocumentForUser,
  getDocumentForUser,
  getDocumentsForUser,
} from "../services/documentService";

import {
  processDocument,
} from "../services/documentProcessingService";

export async function getDocuments(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId =
      req.user!.sub;

    const documents =
      await getDocumentsForUser(
        userId
      );

    res.json({
      success: true,
      data: documents,
    });
  } catch (error) {
    next(error);
  }
}

export async function getDocument(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) {
  try {
    const userId =
      req.user!.sub;

    const document =
      await getDocumentForUser(
        req.params.id,
        userId
      );

    if (!document) {
      res.status(404).json({
        success: false,
        message:
          "Document not found.",
      });

      return;
    }

    res.json({
      success: true,
      data: document,
    });
  } catch (error) {
    next(error);
  }
}

export async function uploadDocument(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId =
      req.user!.sub;

    if (!req.file) {
      res.status(400).json({
        success: false,
        message:
          "A PDF file is required.",
      });

      return;
    }

    const document =
      await createDocument(
        userId,
        req.file.originalname,
        req.file.path,
        req.file.size
      );

    processDocument(
      document.id
    ).catch((error) => {
      console.error(
        `Document processing failed for ${document.id}:`,
        error
      );
    });

    res.status(201).json({
      success: true,
      message:
        "Document uploaded successfully.",
      data: document,
    });
  } catch (error) {
    if (req.file) {
      await fs
        .unlink(req.file.path)
        .catch(() => {});
    }

    next(error);
  }
}

export async function processDocumentById(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) {
  try {
    const userId =
      req.user!.sub;

    const document =
      await getDocumentForUser(
        req.params.id,
        userId
      );

    if (!document) {
      res.status(404).json({
        success: false,
        message:
          "Document not found.",
      });

      return;
    }

    await processDocument(
      document.id
    );

    const updatedDocument =
      await getDocumentForUser(
        document.id,
        userId
      );

    res.json({
      success: true,
      message:
        "Document processed successfully.",
      data: updatedDocument,
    });
  } catch (error) {
    next(error);
  }
}

export async function getDocumentStatus(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) {
  try {
    const userId =
      req.user!.sub;

    const document =
      await getDocumentForUser(
        req.params.id,
        userId
      );

    if (!document) {
      res.status(404).json({
        success: false,
        message:
          "Document not found.",
      });

      return;
    }

    res.json({
      success: true,
      data: {
        id: document.id,
        status: document.status,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteDocument(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) {
  try {
    const userId =
      req.user!.sub;

    const document =
      await getDocumentForUser(
        req.params.id,
        userId
      );

    if (!document) {
      res.status(404).json({
        success: false,
        message:
          "Document not found.",
      });

      return;
    }

    const result =
      await deleteDocumentForUser(
        document.id,
        userId
      );

    if (result.count === 0) {
      res.status(404).json({
        success: false,
        message:
          "Document not found.",
      });

      return;
    }

    const filePath =
      path.resolve(
        process.cwd(),
        document.fileUrl
      );

    await fs
      .unlink(filePath)
      .catch(() => {
        console.warn(
          `Could not delete file: ${filePath}`
        );
      });

    res.json({
      success: true,
      message:
        "Document deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}