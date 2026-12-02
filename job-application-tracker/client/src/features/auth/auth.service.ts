import api from "../../lib/axios";
import type { LoginResponse, RefreshResponse } from "./auth.types";


interface LoginCredentials {
  email: string;
  password: string;
}

export const loginUser = async (credentials: LoginCredentials): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>(
    "/auth/login",
    credentials
  );

  return response.data;
};

export const refreshSession = async (): Promise<RefreshResponse> => {
  const csrfResponse = await api.get<{ csrfToken: string }>("/auth/csrf-token");

  const response = await api.post<RefreshResponse>(
    "/auth/refresh",
    {},
    {
      headers: {
        "X-CSRF-Token": csrfResponse.data.csrfToken,
      },
    }
  );

  return response.data;
};

export const logoutUser = async (): Promise<void> => {
  const csrfResponse = await api.get<{ csrfToken: string }>(
    "/auth/csrf-token"
  );

  await api.post(
    "/auth/logout",
    {},
    {
      headers: {
        "X-CSRF-Token": csrfResponse.data.csrfToken,
      },
    }
  );
};