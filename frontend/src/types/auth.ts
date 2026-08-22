export interface AuthUser {
  sub: string;
  email: string;
  name: string;
  createdAt?: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: AuthUser;
    token: string;
  };
}

export interface MeResponse {
  success: boolean;
  data: AuthUser;
}