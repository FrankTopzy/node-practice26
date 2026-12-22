
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuth } from "../../features/auth/AuthContext";
import AppRouter from "../AppRouter";

const mockUseAuth = vi.hoisted(() => vi.fn());

vi.mock("../../features/auth/AuthContext", () => ({
  useAuth: mockUseAuth,
}));

vi.mock("../../features/auth/pages/LoginPage", () => ({
  default: () => <h1>Login Page</h1>,
}));

vi.mock("../../features/auth/pages/RegisterPage", () => ({
  default: () => <h1>Register Page</h1>,
}));

vi.mock("../../features/dashboard/pages/DashboardPage", () => ({
  default: () => <h1>Dashboard Page</h1>,
}));

vi.mock("../../features/applications/pages/ApplicationsPage", () => ({
  default: () => <h1>Applications Page</h1>,
}));

vi.mock("../../features/applications/pages/ApplicationDetailsPage", () => ({
  default: () => <h1>Application Details Page</h1>,
}));

const renderAppRouter = (route: string) => {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AppRouter />
    </MemoryRouter>
  );
};

describe("AppRouter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render the welcome page on the root route", () => {
    renderAppRouter("/");

    expect(
      screen.getByRole("heading", { name: "Welcome" })
    ).toBeInTheDocument();
  });

  it("should render the LoginPage on the login route", () => {
    renderAppRouter("/login");

    expect(
      screen.getByRole("heading", { name: "Login Page" })
    ).toBeInTheDocument();
  });

  it("should render the RegisterPage on the register route", () => {
    renderAppRouter("/register");

    expect(
      screen.getByRole("heading", { name: "Register Page" })
    ).toBeInTheDocument();
  });

  it("should render the DashboardPage when authenticated", () => {
    mockUseAuth.mockReturnValue({
      accessToken: "test-access-token",
      isInitializing: false,
    } as ReturnType<typeof useAuth>);

    renderAppRouter("/dashboard");

    expect(
      screen.getByRole("heading", { name: "Dashboard Page" })
    ).toBeInTheDocument();
  });

  it("should render the ApplicationsPage when authenticated", () => {
    mockUseAuth.mockReturnValue({
      accessToken: "test-access-token",
      isInitializing: false,
    } as ReturnType<typeof useAuth>);

    renderAppRouter("/applications");

    expect(
      screen.getByRole("heading", { name: "Applications Page" })
    ).toBeInTheDocument();
  });

  it("should render the ApplicationDetailsPage when authenticated", () => {
    mockUseAuth.mockReturnValue({
      accessToken: "test-access-token",
      isInitializing: false,
    } as ReturnType<typeof useAuth>);

    renderAppRouter("/applications/application-123");

    expect(
      screen.getByRole("heading", { name: "Application Details Page" })
    ).toBeInTheDocument();
  });

  it("should redirect unauthenticated users from protected routes to login", () => {
    mockUseAuth.mockReturnValue({
      accessToken: null,
      isInitializing: false,
    } as ReturnType<typeof useAuth>);

    renderAppRouter("/dashboard");

    expect(
      screen.getByRole("heading", { name: "Login Page" })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", { name: "Dashboard Page" })
    ).not.toBeInTheDocument();
  });
});
