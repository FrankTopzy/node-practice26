export interface User {
  id: string;
  name: string;
  email: string;
}

export interface LoginResponse {
  message: string;
  user: User;
  accessToken: string;
}

export interface RefreshResponse {
  message: string;
  user: User;
  accessToken: string;
}