import dotenv from "dotenv";

dotenv.config();

const port = Number(process.env.PORT) || 5000;

export const env = {
  port,
  nodeEnv: process.env.NODE_ENV || "development",
  frontendUrl:
    process.env.FRONTEND_URL || "http://localhost:5173",
};