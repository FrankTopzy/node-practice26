
import { beforeEach, describe, expect, it, vi } from "vitest";
import api from "../../../lib/axios";
import {
  loginUser,
  registerUser,
  refreshSession,
  logoutUser,
} from "../auth.service";
import type {
  LoginCredentials,
  LoginResponse,
  RegisterCredentials,
  RegisterResponse,
  RefreshResponse,
} from "../auth.types";

vi.mock("../../../lib/axios", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe("auth.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockUser = {
    id: "user-123",
    name: "Test User",
    email: "test@example.com",
  };

  const mockLoginCredentials: LoginCredentials = {
    email: "test@example.com",
    password: "Password123!",
  };

  const mockRegisterCredentials: RegisterCredentials = {
    name: "Test User",
    email: "test@example.com",
    password: "Password123!",
  };

  it("should login a user and return response data", async () => {
    const mockResponse: LoginResponse = {
      message: "Login successful",
      user: mockUser,
      accessToken: "test-access-token",
    };

    vi.mocked(api.post).mockResolvedValue({
      data: mockResponse,
    });

    const result = await loginUser(mockLoginCredentials);

    expect(api.post).toHaveBeenCalledWith(
      "/auth/login",
      mockLoginCredentials
    );
    expect(result).toEqual(mockResponse);
  });

  it("should propagate login errors", async () => {
    vi.mocked(api.post).mockRejectedValue(
      new Error("Invalid credentials")
    );

    await expect(
      loginUser(mockLoginCredentials)
    ).rejects.toThrow("Invalid credentials");
  });

  it("should register a user and return response data", async () => {
    const mockResponse: RegisterResponse = {
      message: "Registration successful",
      user: mockUser,
    };

    vi.mocked(api.post).mockResolvedValue({
      data: mockResponse,
    });

    const result = await registerUser(mockRegisterCredentials);

    expect(api.post).toHaveBeenCalledWith(
      "/auth/register",
      mockRegisterCredentials
    );
    expect(result).toEqual(mockResponse);
  });

  it("should propagate registration errors", async () => {
    vi.mocked(api.post).mockRejectedValue(
      new Error("Registration failed")
    );

    await expect(
      registerUser(mockRegisterCredentials)
    ).rejects.toThrow("Registration failed");
  });

  it("should refresh the session using the CSRF token", async () => {
    const mockResponse: RefreshResponse = {
      message: "Session refreshed",
      user: mockUser,
      accessToken: "new-access-token",
    };

    vi.mocked(api.get).mockResolvedValue({
      data: {
        csrfToken: "test-csrf-token",
      },
    });

    vi.mocked(api.post).mockResolvedValue({
      data: mockResponse,
    });

    const result = await refreshSession();

    expect(api.get).toHaveBeenCalledWith("/auth/csrf-token");

    expect(api.post).toHaveBeenCalledWith(
      "/auth/refresh",
      {},
      {
        headers: {
          "X-CSRF-Token": "test-csrf-token",
        },
      }
    );

    expect(result).toEqual(mockResponse);
  });

  it("should propagate errors when refreshing the session", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: {
        csrfToken: "test-csrf-token",
      },
    });

    vi.mocked(api.post).mockRejectedValue(
      new Error("Refresh failed")
    );

    await expect(refreshSession()).rejects.toThrow("Refresh failed");
  });

  it("should logout using the CSRF token", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: {
        csrfToken: "test-csrf-token",
      },
    });

    vi.mocked(api.post).mockResolvedValue({
      data: {
        message: "Logout successful",
      },
    });

    await expect(logoutUser()).resolves.toBeUndefined();

    expect(api.get).toHaveBeenCalledWith("/auth/csrf-token");

    expect(api.post).toHaveBeenCalledWith(
      "/auth/logout",
      {},
      {
        headers: {
          "X-CSRF-Token": "test-csrf-token",
        },
      }
    );
  });

  it("should propagate logout errors", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: {
        csrfToken: "test-csrf-token",
      },
    });

    vi.mocked(api.post).mockRejectedValue(
      new Error("Logout failed")
    );

    await expect(logoutUser()).rejects.toThrow("Logout failed");
  });
});
