import {
  Router,
} from "express";

import {
  createDocumentUpload,
} from "../controllers/uploadController.js";

const router =
  Router();

router.post(
  "/",
  createDocumentUpload
);

export default router;