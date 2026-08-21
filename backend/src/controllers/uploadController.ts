import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

import {
  createUploadUrl,
} from "../services/s3Service.js";

const prisma =
  new PrismaClient();

export async function createDocumentUpload(
  req: Request,
  res: Response
) {
  try {
    const user =
      res.locals.user;

    if (!user?.id) {
      return res.status(401).json({
        success: false,
        message:
          "Authentication required.",
      });
    }

    const {
      filename,
      contentType,
      fileSize,
    } = req.body;

    if (!filename) {
      return res.status(400).json({
        success: false,
        message:
          "Filename is required.",
      });
    }

    if (
      contentType !==
      "application/pdf"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Only PDF files are supported.",
      });
    }

    if (
      typeof fileSize !== "number" ||
      fileSize <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "A valid file size is required.",
      });
    }

    const document =
      await prisma.document.create({
        data: {
          userId: user.id,
          filename,
          s3Key: "temporary",
          status: "UPLOADING",
          fileSize,
        },
      });

    const s3Key =
      `users/${user.id}/documents/${document.id}/${filename}`;

    await prisma.document.update({
      where: {
        id: document.id,
      },
      data: {
        s3Key,
      },
    });

    const uploadUrl =
      await createUploadUrl(
        s3Key,
        contentType
      );

    return res.status(201).json({
      success: true,
      data: {
        documentId: document.id,
        uploadUrl,
        s3Key,
      },
    });
  } catch (error) {
    console.error(
      "Create document upload error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to create upload.",
    });
  }
}