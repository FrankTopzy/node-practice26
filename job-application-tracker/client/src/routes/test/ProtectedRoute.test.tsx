
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuth } from "../../features/auth/AuthContext";
import ProtectedRoute from "../ProtectedRoute";

const mockUseAuth = vi.hoisted(() => vi.fn());

vi.mock("../../features/auth/AuthContext", () => ({
  useAuth: mockUseAuth,
}));

const renderProtectedRoute = () => {
  return render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <Routes>
        <Route path="/login" element={<p>Login Page</p>} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<p>Dashboard Page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
};

describe("ProtectedRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should display session checking message while initializing", () => {
    mockUseAuth.mockReturnValue({
      accessToken: null,
      isInitializing: true,
    } as ReturnType<typeof useAuth>);

    renderProtectedRoute();

    expect(screen.getByText("Checking your session...")).toBeInTheDocument();
    expect(screen.queryByText("Dashboard Page")).not.toBeInTheDocument();
    expect(screen.queryByText("Login Page")).not.toBeInTheDocument();
  });

  it("should redirect to login when no access token exists", () => {
    mockUseAuth.mockReturnValue({
      accessToken: null,
      isInitializing: false,
    } as ReturnType<typeof useAuth>);

    renderProtectedRoute();

    expect(screen.getByText("Login Page")).toBeInTheDocument();
    expect(screen.queryByText("Dashboard Page")).not.toBeInTheDocument();
  });

  it("should render the protected route when an access token exists", () => {
    mockUseAuth.mockReturnValue({
      accessToken: "test-access-token",
      isInitializing: false,
    } as ReturnType<typeof useAuth>);

    renderProtectedRoute();

    expect(screen.getByText("Dashboard Page")).toBeInTheDocument();
    expect(screen.queryByText("Login Page")).not.toBeInTheDocument();
  });
});
