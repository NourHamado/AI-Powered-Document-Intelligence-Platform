import express from "express";
import cors from "cors";
import uploadRoutes from "./routes/uploadRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";

import { env } from "./config/env.js";
import { authenticate } from "./middleware/auth.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { syncUser } from "./middleware/syncUser.js";

const app = express();

app.use(
  cors({
    origin: env.frontendUrl,
  })
);

app.use(express.json());

app.get(
  "/api/health",
  (_req, res) => {
    res.status(200).json({
      success: true,
      message:
        "Document Intelligence API is running.",
    });
  }
);

app.get(
  "/api/auth/me",
  authenticate,
  (req, res) => {
    res.status(200).json({
      success: true,
      data: req.user,
    });
  }
);

app.use(
  "/api/documents",
  authenticate,
  syncUser,
  documentRoutes
);

app.use(
  "/api/uploads",
  authenticate,
  syncUser,
  uploadRoutes
);

app.use(notFound);

app.use(errorHandler);

app.listen(env.port, () => {
  console.log(
    `API server running at http://localhost:${env.port}`
  );
});