import RegisterPage from "../pages/RegisterPage";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";




const { mockRegisterUser, mockNavigate } = vi.hoisted(() => ({
  mockRegisterUser: vi.fn(),
  mockNavigate: vi.fn(),
}));


vi.mock("../auth.service", () => ({
  registerUser: mockRegisterUser,
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe("RegisterPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });


  const renderRegisterPage = () => {
    return render(
      <MemoryRouter>
        <RegisterPage/>
      </MemoryRouter>
    )
  }

  it("should render the register form", () => {
    renderRegisterPage();

    expect(screen.getByRole("heading", {name: /create your account/i })).toBeInTheDocument();

    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();

    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();

    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();

    expect(screen.getByRole("button", { name: /create account/i})).toBeInTheDocument();
  });


  it("should allow users to enter credentials", async () => {
    const user = userEvent.setup();

    renderRegisterPage();

    await user.type(
      screen.getByLabelText(/full name/i),
      "Frank Topzy"
    );

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "pass12345"
    )

    expect(screen.getByLabelText(/full name/i))
    .toHaveValue("Frank Topzy");

    expect(screen.getByLabelText(/email address/i))
      .toHaveValue("test@example.com");

    expect(screen.getByLabelText(/password/i))
      .toHaveValue("pass12345");
  });

  it("should register successfully and navigate to the login page", async () => {
    const user = userEvent.setup();

    const mockUser = {
      id: "user-123",
      name: "Test user",
      email: "test@example.com"
    }

    //wraps data in a promise that succeeds straight away. It's shorthand for mockReturnValue(Promise.resolve(data))
    mockRegisterUser.mockResolvedValue({
      user: mockUser,
    });

    renderRegisterPage();

    await user.type(
      screen.getByLabelText(/full name/i),
      "Frank Topzy"
    );

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "pass12345"
    );

    await user.click(
      screen.getByRole("button", { name: /create account/i})
    );

    await waitFor(() => {
      expect(mockRegisterUser).toHaveBeenCalledWith({
        name: "Frank Topzy",
        email: "test@example.com",
        password: "pass12345"
      });

      expect(mockNavigate).toHaveBeenCalledWith("/login",)
    });
  });


  it("should display the backend error message when registration fails", async() => {
    const user = userEvent.setup();

    mockRegisterUser.mockRejectedValue({
      isAxiosError: true,
      response: {
        data: {
          message: "Email already registered.",
        },
      },
    });

    renderRegisterPage();

    await user.type(
      screen.getByLabelText(/full name/i),
      "Frank Topzy"
    );

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "pass12345"
    );

    await user.click(
      screen.getByRole("button", {name: /create account/i})
    );

    expect(
      await screen.findByText("Email already registered.")
    ).toBeInTheDocument();

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("should display a fallback axios error", async () => {
    const user = userEvent.setup();

    mockRegisterUser.mockRejectedValue({
      isAxiosError: true,
      response: {
        data: {}
      }
    });

    renderRegisterPage();

    await user.type(
      screen.getByLabelText(/full name/i),
      "Frank Topzy"
    );

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "pass12345"
    );

    await user.click(
      screen.getByRole("button", { name: /create account/i })
    );

    expect(
      await screen.findByText("Registration failed. Please check your details and try again.")
    ).toBeInTheDocument();

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("should display a fallback message when an unexpected error occurs", async () => {
    const user = userEvent.setup();

    mockRegisterUser.mockRejectedValue(new Error("Unexpected failure"));

    renderRegisterPage();

    await user.type(
      screen.getByLabelText(/full name/i),
      "Frank Topzy"
    );

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "pass12345"
    );

    await user.click(
      screen.getByRole("button", { name: /create account/i })
    );

    expect(
      await screen.findByText("An unexpected error occurred.")
    ).toBeInTheDocument();

    expect(mockNavigate).not.toHaveBeenCalled();
  });


  it("should show a loading state while registration is processing", async () => {
    const user = userEvent.setup();

    let resolveRegister!: (value: {
      user: {id: string; name: string; email: string;};
    }) => void;

    const registerPromise = new Promise((resolve) => {
      resolveRegister = resolve;
    });


    mockRegisterUser.mockReturnValue(registerPromise);

    renderRegisterPage();

    await user.type(
      screen.getByLabelText(/full name/i),
      "Frank Topzy"
    );

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "pass12345"
    );

    await user.click(
      screen.getByRole("button", { name: /create account/i })
    );

    expect(
      screen.getByRole("button", { name: /creating account.../i })
    ).toBeInTheDocument();

    resolveRegister({
      user: {
        id: "user-123",
        name: "Test User",
        email: "test@example.com",
      },
    });

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /^create account$/i })
      ).toBeInTheDocument();
    });
  });

  it("should disable the submit button while registration is processing", async () => {
    const user = userEvent.setup();

    let resolveRegister! : (value: {
      user: { id: string; name: string; email: string };
    }) => void;

    const registerPromise = new Promise((resolve) => {
      resolveRegister = resolve
    })

    mockRegisterUser.mockReturnValue(registerPromise);

    renderRegisterPage();

    await user.type(
      screen.getByLabelText(/full name/i),
      "Frank Topzy"
    );

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "pass12345"
    );

    const submitBtn = screen.getByRole("button", { name: /create account/i });

    await user.click( submitBtn );

    expect(
      screen.getByRole("button", { name: /Creating account.../i })
    ).toBeDisabled();

    resolveRegister({
      user: {
        id: "user-123",
        name: "Frank",
        email: "test@example.com"
      },
    });

    await waitFor(() => {
      expect(
        submitBtn
      ).toBeEnabled();
    });
  });


  it("should reset the loading state after registration fails", async() => {
    const user = userEvent.setup();

    mockRegisterUser.mockRejectedValue(new Error("Network failure"));

    renderRegisterPage();

    await user.type(
      screen.getByLabelText(/full name/i),
      "Frank Topzy"
    );

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "pass12345"
    );

    const submitBtn = screen.getByRole("button", { name: /create account/i });

    await user.click( submitBtn );

    expect(
      await screen.findByText("An unexpected error occurred.")
    ).toBeInTheDocument();

    expect(
      submitBtn
    ).toBeInTheDocument();

     await waitFor(() => {
      expect(submitBtn).toHaveTextContent("Create account");
      expect(submitBtn).toBeEnabled();
    });
  })

  it("should reject whitespace-only name and password", async () => {
    const user = userEvent.setup();

    renderRegisterPage();

    await user.type(
      screen.getByLabelText(/full name/i),
      " "
    );

    await user.type(
      screen.getByLabelText(/email address/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      " "
    );

    await user.click(
      screen.getByRole("button", { name: /create account/i})
    );

    expect(
      await screen.findByText("Please fill in all fields.")
    ).toBeInTheDocument();

    expect(mockRegisterUser).not.toHaveBeenCalled();
  })
})
