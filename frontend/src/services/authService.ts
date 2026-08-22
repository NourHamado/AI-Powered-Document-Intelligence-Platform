import {
  apiRequest,
} from "./api";

import type {
  AuthResponse,
  MeResponse,
} from "../types/auth";

export interface SignupData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export async function signupUser(
  data: SignupData
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>(
    "/auth/signup",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}

export async function loginUser(
  data: LoginData
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}

export async function getCurrentUser(): Promise<MeResponse> {
  return apiRequest<MeResponse>(
    "/auth/me",
    {
      method: "GET",
      requiresAuth: true,
    }
  );
}