import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, /*act, waitFor*/ } from "@testing-library/react";
import { AuthProvider, useAuth } from "../AuthContext";
import { refreshSession, } from "../auth.service";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
//import { setAccessToken } from "../../../lib/axios";


/* const mocks = vi.hoisted(() => ({
  refreshSession: vi.fn(),
  logoutUser: vi.fn(),
  setAccessToken: vi.fn(),
}));

vi.mock("./auth.service", () => ({
  refreshSession: mocks.refreshSession,
  logoutUser: mocks.logoutUser,
}));

vi.mock("../../lib/axios", () => ({
  setAccessToken: mocks.setAccessToken,
})); */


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
  const { user, accessToken, isInitializing, setAuth, clearAuth, logout } = useAuth();

  return (
    <>
      <p>User: {user?.name ?? "No user"}</p>
      <p>Access token: { accessToken ?? "No token" }</p>
      <p>Initializing: { String(isInitializing) }</p>

      <button
        onClick={() =>
          setAuth(
            {
              id: "user-2",
              name: "Jane Doe",
              email: "jane@example.com",
            },
            "new-access-token"
          )
        }
      >
        Set authentication
      </button>

      <button
        onClick={() =>
          clearAuth()
        }
      >
        CLear authentication
      </button>

      <button
        onClick={() => void logout().catch(() => {})}
      >
        logout
      </button>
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
    );

    expect(screen.getByText("User: No user")).toBeInTheDocument();
    expect(screen.getByText("Access token: No token")).toBeInTheDocument();
    expect(screen.getByText("Initializing: true")).toBeInTheDocument();

    expect(refreshSession).toHaveBeenCalledTimes(1);

  });

  it("should restore the user's session when refreshSession succeeds.", async () => {
    const mockUser = {
      id: "user-1",
      name: "john Doe",
      email: "john@example.com"
    };

    const mockToken = "test-access-token";

    mockRefreshSession.mockResolvedValue({
      user: mockUser,
      accessToken: mockToken,
    });

    render(
      <AuthProvider>
        <TestConsumer/>
      </AuthProvider>
    );

    expect(await screen.findByText("User: john Doe")).toBeInTheDocument();
    expect(screen.getByText(`Access token: ${mockToken}`)).toBeInTheDocument();
    expect(screen.getByText("Initializing: false")).toBeInTheDocument();

    expect(mockSetAccessToken).toHaveBeenCalledWith(mockToken);
  });

  it("should clear authentication state when refreshSession fails", async () => {
    mockRefreshSession.mockRejectedValue(new Error("Unexpected failure"));

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    expect(screen.getByText("User: No user")).toBeInTheDocument();
    expect(screen.getByText("Access token: No token")).toBeInTheDocument();
    expect(await screen.findByText("Initializing: false")).toBeInTheDocument();

    expect(mockSetAccessToken).toHaveBeenCalledWith(null);
    expect(mockRefreshSession).toHaveBeenCalledTimes(1);
  });

  it("should update authentication state when setAuth is called", async () => {
    const user = userEvent.setup();

    mockRefreshSession.mockRejectedValue( new Error("No active session"));

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    expect(await screen.findByText("Initializing: false")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /set authentication/i})
    );

    expect(await screen.findByText("User: Jane Doe")).toBeInTheDocument();

    expect(await screen.findByText("Access token: new-access-token")).toBeInTheDocument();

    expect(mockSetAccessToken).toHaveBeenCalledWith("new-access-token");
  });

  it("should clear authentication state when clearAuth is called", async () => {
    const user = userEvent.setup();

    mockRefreshSession.mockRejectedValue(new Error("No active session"));

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    expect(await screen.findByText("Initializing: false")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /set authentication/i })
    );

    expect(await screen.findByText("User: Jane Doe")).toBeInTheDocument();

    expect(await screen.findByText("Access token: new-access-token")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /clear authentication/i })
    );

    expect(screen.getByText("User: No user")).toBeInTheDocument();

    expect(screen.getByText("Access token: No token")).toBeInTheDocument();

    expect(mockSetAccessToken).toHaveBeenCalledWith(null);
  });

  it("should logout successfully and clear authentication state", async () => {
    const user = userEvent.setup();

    mockRefreshSession.mockRejectedValue( new Error("No active session"));

    mockLogoutUser.mockResolvedValue(undefined);

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    expect(await screen.findByText("Initializing: false")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /set authentication/i })
    );

    expect(await screen.findByText("User: Jane Doe")).toBeInTheDocument();

    expect(await screen.findByText("Access token: new-access-token")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /logout/i })
    );

    expect(mockLogoutUser).toHaveBeenCalledTimes(1);

    expect(screen.getByText("User: No user")).toBeInTheDocument();

    expect(screen.getByText("Access token: No token")).toBeInTheDocument();

    expect(mockSetAccessToken).toHaveBeenCalledWith(null);
  });

  it("should clear authentication state even when logout fails", async () => {
    const user = userEvent.setup();

    mockRefreshSession.mockRejectedValue(new Error("No active session"));
    mockLogoutUser.mockRejectedValue(new Error("Logout failed"));

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    expect(await screen.findByText("Initializing: false")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /set authentication/i })
    );

    expect(await screen.findByText("User: Jane Doe")).toBeInTheDocument();

    expect(await screen.findByText("Access token: new-access-token")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /logout/i })
    );

    expect(mockLogoutUser).toHaveBeenCalledTimes(1);

    expect(screen.getByText("User: No user")).toBeInTheDocument();

    expect(screen.getByText("Access token: No token")).toBeInTheDocument();

    expect(mockSetAccessToken).toHaveBeenCalledWith(null);
  });

  it("should throw an error when useAuth is used outside AuthProvider", () => {
    <TestConsumer />

    expect(() => render(<TestConsumer />)).toThrow(
      "useAuth must be used within an AuthProvider"
    );
  });

  it("should initialize the session only once in StrictMode", async () => {
    mockRefreshSession.mockRejectedValue(new Error("No active session"));

    render(
      <StrictMode>
        <AuthProvider>
          <TestConsumer />
        </AuthProvider>
      </StrictMode>
    );

    expect(await screen.findByText("Initializing: false")).toBeInTheDocument();

    expect(mockRefreshSession).toHaveBeenCalledTimes(1);
  });

});