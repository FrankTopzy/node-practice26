import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, act, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "../AuthContext";
import { refreshSession, logoutUser } from "../auth.service";
import { setAccessToken } from "../../../lib/axios";


const { mockRefreshSession, mockLogoutUser, mockSetAccessToken } = vi.hoisted(() => ({
  mockRefreshSession: vi.fn(),
  mockLogoutUser: vi.fn(),
  mockSetAccessToken: vi.fn(),
}));

vi.mock("../auth.service", () => ({
  refreshSession: mockRefreshSession,
  logoutUser: mockLogoutUser
}));

vi.mock("../../../lib/axios", () => ({
  setAccessToken: mockSetAccessToken,
}));

function TestConsumer() {
  const { user, accessToken, isInitializing } = useAuth();

  return (
    <>
      <p>User: {user?.name ?? "No user"}</p>
      <p>Access token: { accessToken ?? "No token" }</p>
      <p>Initializing: { String(isInitializing) }</p>
    </>
  )
}

describe("AuthCOntext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should start with an empty authentication state", () => {
    // Keep refreshSession pending so initialization does not finish.
    mockRefreshSession.mockReturnValue(new Promise(() => {}));


    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    )

    expect(screen.getByText("User: No user")).toBeInTheDocument();
    expect(screen.getByText("Access token: No token")).toBeInTheDocument();
    expect(screen.getByText("Initializing: true")).toBeInTheDocument();

    expect(refreshSession).toHaveBeenCalledTimes(1);

  });

});