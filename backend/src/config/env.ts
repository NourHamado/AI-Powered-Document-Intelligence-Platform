import dotenv from "dotenv";

dotenv.config();

const port = Number(process.env.PORT) || 5000;

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error(
    "JWT_SECRET is not defined in the environment variables."
  );
}

export const env = {
  port,

  nodeEnv:
    process.env.NODE_ENV || "development",

  frontendUrl:
    process.env.FRONTEND_URL ||
    "http://localhost:5173",

  jwtSecret,

  jwtExpiresIn:
    process.env.JWT_EXPIRES_IN || "1d",
};