import express from "express";
import cors from "cors";
import path from "path";

import { env } from "./config/env";
import { prisma } from "./config/database";

import routes from "./routes";

import { notFound } from "./middleware/notFound";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.use(
  cors({
    origin: env.frontendUrl,
  })
);

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);

app.use(
  "/uploads",
  express.static(
    path.resolve(
      process.cwd(),
      "uploads"
    )
  )
);

app.get(
  "/api/health",
  async (req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;

      res.status(200).json({
        success: true,
        message:
          "Document Intelligence API is running.",
        database: "connected",
      });
    } catch (error) {
      console.error(
        "Database health check failed:",
        error
      );

      res.status(503).json({
        success: false,
        message:
          "Database connection failed.",
        database: "disconnected",
      });
    }
  }
);

app.use("/api", routes);

app.use(notFound);

app.use(errorHandler);

const startServer = async (): Promise<void> => {
  try {
    await prisma.$connect();

    console.log(
      "PostgreSQL connected successfully."
    );

    app.listen(env.port, () => {
      console.log(
        `Server running on http://localhost:${env.port}`
      );
    });
  } catch (error) {
    console.error(
      "Unable to connect to PostgreSQL:",
      error
    );

    process.exit(1);
  }
};

startServer();