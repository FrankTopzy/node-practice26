import api from "../../lib/axios";
import type { LoginCredentials, LoginResponse, RefreshResponse, RegisterCredentials, RegisterResponse } from "./auth.types";


export const loginUser = async (credentials: LoginCredentials): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>(
    "/auth/login",
    credentials
  );

  return response.data;
};

export const registerUser = async ( credentials: RegisterCredentials ): Promise<RegisterResponse> => {
  const response = await api.post<RegisterResponse>(
    "/auth/register",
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