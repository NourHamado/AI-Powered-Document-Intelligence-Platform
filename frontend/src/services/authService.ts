import {
  AuthenticationDetails,
  CognitoUser,
  CognitoUserAttribute,
} from "amazon-cognito-identity-js";

import { userPool } from "../config/cognito";

export interface SignUpData {
  name: string;
  email: string;
  password: string;
}

export function signUp({
  name,
  email,
  password,
}: SignUpData): Promise<void> {
  return new Promise(
    (resolve, reject) => {
      const attributes = [
        new CognitoUserAttribute({
          Name: "email",
          Value: email,
        }),

        new CognitoUserAttribute({
          Name: "name",
          Value: name,
        }),
      ];

      userPool.signUp(
        email,
        password,
        attributes,
        [],
        (error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        }
      );
    }
  );
}

export function confirmSignUp(
  email: string,
  code: string
): Promise<void> {
  return new Promise(
    (resolve, reject) => {
      const user =
        new CognitoUser({
          Username: email,
          Pool: userPool,
        });

      user.confirmRegistration(
        code,
        true,
        (error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        }
      );
    }
  );
}

export function login(
  email: string,
  password: string
): Promise<void> {
  return new Promise(
    (resolve, reject) => {
      const user =
        new CognitoUser({
          Username: email,
          Pool: userPool,
        });

      const authenticationDetails =
        new AuthenticationDetails({
          Username: email,
          Password: password,
        });

      user.authenticateUser(
        authenticationDetails,
        {
          onSuccess: (session) => {
            console.log(
              "ACCESS TOKEN:",
              session.getAccessToken().getJwtToken()
            );
            resolve();
          },

          onFailure: (error) => {
            reject(error);
          },
        }
      );
    }
  );
}

export function logout(): void {
  const user =
    userPool.getCurrentUser();

  user?.signOut();
}

export function getCurrentUser() {
  return userPool.getCurrentUser();
}

export function getAccessToken(): Promise<string> {
  return new Promise(
    (resolve, reject) => {
      const user =
        userPool.getCurrentUser();

      if (!user) {
        reject(
          new Error("User is not logged in.")
        );

        return;
      }

      user.getSession(
        (error: Error | null, session: any) => {
          if (error) {
            reject(error);
            return;
          }

          if (!session?.isValid()) {
            reject(
              new Error(
                "Authentication session is invalid."
              )
            );

            return;
          }

          resolve(
            session
              .getAccessToken()
              .getJwtToken()
          );
        }
      );
    }
  );
}

export function forgotPassword(
  email: string
): Promise<void> {
  return new Promise(
    (resolve, reject) => {
      const user =
        new CognitoUser({
          Username: email,
          Pool: userPool,
        });

      user.forgotPassword({
        onSuccess: () => {
          resolve();
        },

        onFailure: (error) => {
          reject(error);
        },
      });
    }
  );
}

export function confirmPassword(
  email: string,
  code: string,
  newPassword: string
): Promise<void> {
  return new Promise(
    (resolve, reject) => {
      const user =
        new CognitoUser({
          Username: email,
          Pool: userPool,
        });

      user.confirmPassword(
        code,
        newPassword,
        {
          onSuccess: () => {
            resolve();
          },

          onFailure: (error) => {
            reject(error);
          },
        }
      );
    }
  );
}