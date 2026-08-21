export interface AuthenticatedUser {
  sub: string;
  userId: string;
  username?: string;
  email?: string;
}