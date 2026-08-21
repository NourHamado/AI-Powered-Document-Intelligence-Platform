import {
  CognitoJwtVerifier,
} from "aws-jwt-verify";

import { env } from "./env.js";

export const accessTokenVerifier =
  CognitoJwtVerifier.create({
    userPoolId:
      env.cognito.userPoolId,

    tokenUse: "access",

    clientId:
      env.cognito.clientId,
  });