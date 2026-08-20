import { Router } from "express";

import {
  askDocumentQuestion,
  createDocumentHandler,
  deleteDocumentHandler,
  getDocument,
  getDocuments,
  getDocumentStatusHandler,
  processDocumentHandler,
  summarizeDocumentHandler,
} from "../controllers/documentController.js";

const router = Router();

router.post(
  "/",
  createDocumentHandler
);

router.get(
  "/",
  getDocuments
);

router.get(
  "/:id",
  getDocument
);

router.delete(
  "/:id",
  deleteDocumentHandler
);

router.post(
  "/:id/process",
  processDocumentHandler
);

router.get(
  "/:id/status",
  getDocumentStatusHandler
);

router.post(
  "/:id/summarize",
  summarizeDocumentHandler
);

router.post(
  "/:id/questions",
  askDocumentQuestion
);

export default router;