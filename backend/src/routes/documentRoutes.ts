import {
  Router,
} from "express";

import {
  authenticate,
} from "../middleware/authMiddleware";

import {
  uploadPdf,
} from "../middleware/uploadMiddleware";

import {
  getDocuments,
  getDocument,
  uploadDocument,
  processDocumentById,
  getDocumentStatus,
  deleteDocument,
} from "../controllers/documentController";

const router =
  Router();

router.use(
  authenticate
);

router.post(
  "/",
  uploadPdf.single("file"),
  uploadDocument
);

router.get(
  "/",
  getDocuments
);

router.get(
  "/:id",
  getDocument
);

router.post(
  "/:id/process",
  processDocumentById
);

router.get(
  "/:id/status",
  getDocumentStatus
);

router.delete(
  "/:id",
  deleteDocument
);

export default router;