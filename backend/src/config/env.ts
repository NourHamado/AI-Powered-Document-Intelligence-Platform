import dotenv from "dotenv";

dotenv.config();

const port =
  Number(process.env.PORT) || 5000;

const cognitoRegion =
  process.env.COGNITO_REGION;

const cognitoUserPoolId =
  process.env.COGNITO_USER_POOL_ID;

const cognitoClientId =
  process.env.COGNITO_CLIENT_ID;

if (
  !cognitoRegion ||
  !cognitoUserPoolId ||
  !cognitoClientId
) {
  throw new Error(
    "Cognito configuration is missing."
  );
}

export const env = {
  port,

  nodeEnv:
    process.env.NODE_ENV ||
    "development",

  frontendUrl:
    process.env.FRONTEND_URL ||
    "http://localhost:5173",

  cognito: {
    region: cognitoRegion,
    userPoolId: cognitoUserPoolId,
    clientId: cognitoClientId,
  },
};