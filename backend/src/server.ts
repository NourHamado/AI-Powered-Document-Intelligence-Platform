import express from "express";
import cors from "cors";

import { env } from "./config/env.js";
import documentRoutes from "./routes/documentRoutes.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(
  cors({
    origin: env.frontendUrl,
  })
);

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Document Intelligence API is running.",
  });
});

app.use(
  "/api/documents",
  documentRoutes
);

app.use(notFound);

app.use(errorHandler);

app.listen(env.port, () => {
  console.log(
    `API server running at http://localhost:${env.port}`
  );
});