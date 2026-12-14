import { describe, expect, it, vi, beforeEach, afterEach  } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import LoginPage from "../pages/LoginPage";


const { mockLoginUser, mockSetAuth, mockNavigate } = vi.hoisted(() => ({//vi.hoisted is needed because Vitest hoists vi.mock
  mockLoginUser: vi.fn(),//creates a mock function.
  mockSetAuth: vi.fn(),
  mockNavigate: vi.fn(),
}));

//swaps a real module for a fake one while your test runs.
vi.mock("../auth.service", () => ({
  loginUser: mockLoginUser,
}));

vi.mock("../AuthContext", () => ({
  useAuth: () => ({
    setAuth: mockSetAuth,
  }),
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();

  return {
    ...actual,  // all the real exports //copy everything from the real module into this new object.
    useNavigate: () => mockNavigate,    // except this one, which we replace
  }
})

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  //puts your component into a simulated DOM.
  const renderLoginPage = () => {
    return render(
      //is a router that keeps the URL in memory instead of a real browser address bar. It's needed because things like <Link> crash outside a router.
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    )
  }

  //Rendering
  it("should render the login form", () => {
    renderLoginPage();

    expect(screen.getByRole("heading", { name: /welcome back/i })).toBeInTheDocument();

    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();

    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();

    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
  });


  //User input
  it("should allow users to enter their credentials", async () => {
    const user = userEvent.setup(); //creates a simulated user who can type, click and tab around.

    renderLoginPage();

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "password123"
    );

    expect(screen.getByLabelText(/email address/i)).toHaveValue(
      "test@example.com"
    );

    expect(screen.getByLabelText(/password/i)).toHaveValue(
      "password123"
    );
  });


  //Successful login
  it("should log in successfully and navigate to the dashboard", async () => {
    const user = userEvent.setup();

    const mockUser = {
      id: "user-123",
      name: "Test User",
      email: "test@example.com",
    };

    mockLoginUser.mockResolvedValue({
      user: mockUser,
      accessToken: "test-access-token",
    });

    renderLoginPage();

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "password123"
    );

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    await waitFor(() => {
      expect(mockLoginUser).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      });

      expect(mockSetAuth).toHaveBeenCalledWith(
        mockUser,
        "test-access-token"
      );

      expect(mockNavigate).toHaveBeenCalledWith("/dashboard", { replace: true });
    });
  });


  //Backend errors
  it("should display the backend error message when login fails", async () => {
    const user = userEvent.setup();

    mockLoginUser.mockRejectedValue({
      isAxiosError: true,
      response: {
        data: {
          message: "Invalid email or password.",
        },
      },
    });

    renderLoginPage();

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "wrong-password"
    );

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(
      await screen.findByText("Invalid email or password.")
    ).toBeInTheDocument();

    expect(mockNavigate).not.toHaveBeenCalled();
  });


  //Unexpected errors
  it("should display a fallback message when an unexpected error occurs", async () => {
    const user = userEvent.setup();

    mockLoginUser.mockRejectedValue(new Error("Unexpected failure"));

    renderLoginPage();

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "password123"
    );

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(
      await screen.findByText("An unexpected error occurred.")
    ).toBeInTheDocument();
  });


  //Missing error message
  it("should display a fallback message when the Axios error has no backend message", async () => {
    const user = userEvent.setup();

    mockLoginUser.mockRejectedValue({
      isAxiosError: true,
      response: {
        data: {},
      },
    });

    renderLoginPage();

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "password123"
    );

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(
      await screen.findByText("Something went wrong. Please try again.")
    ).toBeInTheDocument();
  });


  //Loading state
  it("should show a loading state while login is processing", async () => {
    const user = userEvent.setup();

    let resolveLogin!: (value: {//! tells TypeScript the variable will be assigned before it's used.
      user: { id: string; name: string; email: string };
      accessToken: string;
    }) => void;

    const loginPromise = new Promise((resolve) => {
      resolveLogin = resolve;
    });

    mockLoginUser.mockReturnValue(loginPromise);

    renderLoginPage();

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "password123"
    );

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(
      screen.getByRole("button", { name: /signing in/i })
    ).toBeInTheDocument();

    resolveLogin({
      user: {
        id: "user-123",
        name: "Test User",
        email: "test@example.com",
      },
      accessToken: "test-access-token",
    });

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /^sign in$/i })
      ).toBeInTheDocument();
    });
  });


  //Whitespace validation
  it("should reject whitespace-only passwords", async () => {
    const user = userEvent.setup();
    const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});

    renderLoginPage();

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "   "
    );

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(alertSpy).toHaveBeenCalledWith(
      "Please enter your email and password."
    );

    expect(mockLoginUser).not.toHaveBeenCalled();
  });


  //Loading reset after failure
  it("should reset the loading state after login fails", async () => {
    const user = userEvent.setup();

    mockLoginUser.mockRejectedValue(
      new Error("Network failure")
    );

    renderLoginPage();

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "password123"
    );

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(
      await screen.findByText("An unexpected error occurred.")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /^sign in$/i })
    ).toBeInTheDocument();
  });


  //Disabled submit button
  it("should disable the submit button while login is processing", async () => {
    const user = userEvent.setup();

    let resolveLogin!: (value: {
      user: { id: string; name: string; email: string };
      accessToken: string;
    }) => void;

    const loginPromise = new Promise((resolve) => {
      resolveLogin = resolve;
    });

    mockLoginUser.mockReturnValue(loginPromise);

    renderLoginPage();

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "password123"
    );

    const submitButton = screen.getByRole("button", {
      name: /sign in/i,
    });

    await user.click(submitButton);

    expect(
      screen.getByRole("button", { name: /signing in/i })
    ).toBeDisabled();

    resolveLogin({
      user: {
        id: "user-123",
        name: "Test User",
        email: "test@example.com",
      },
      accessToken: "test-access-token",
    });

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /^sign in$/i })
      ).toBeEnabled();
    });
  });

})