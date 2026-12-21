
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ApplicationDetailsPage from "../pages/ApplicationDetailsPage";
import { getApplicationById } from "../application.service";
import type { Application } from "../application.types";

const { mockNavigate, mockUseParams } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockUseParams: vi.fn(),
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("react-router-dom")>();

  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: mockUseParams,
  };
});

vi.mock("../../../components/layout/DashboardLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

vi.mock("../application.service", () => ({
  getApplicationById: vi.fn(),
}));

const mockGetApplicationById = vi.mocked(getApplicationById);

const mockApplication = {
  id: "application-1",
  userId: "user-1",
  company: "Google",
  jobTitle: "Frontend Developer",
  status: "INTERVIEW",
  location: "Lagos, Nigeria",
  appliedAt: "2026-12-01T00:00:00.000Z",
  createdAt: "2026-11-25T00:00:00.000Z",
  updatedAt: "2026-12-10T00:00:00.000Z",
  jobDescription: "Build user interfaces.\nWork with React.",
  notes: "Prepare for technical interview.",
  jobUrl: "https://example.com/jobs/123",
} as Application;

describe("ApplicationDetailsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseParams.mockReturnValue({
      applicationId: "application-1",
    });
  });

  it("should display the loading state while fetching application details", () => {
    mockGetApplicationById.mockReturnValue(
      new Promise(() => {})
    );

    render(<ApplicationDetailsPage />);

    expect(
      screen.getByText("Loading application details...")
    ).toBeInTheDocument();
  });

  it("should fetch and display application details successfully", async () => {
    mockGetApplicationById.mockResolvedValue(mockApplication);

    render(<ApplicationDetailsPage />);

    expect(
      await screen.findByRole("heading", {
        name: "Frontend Developer",
      })
    ).toBeInTheDocument();

    expect(screen.getByText("Google")).toBeInTheDocument();
    expect(screen.getByText("INTERVIEW")).toBeInTheDocument();
    expect(screen.getByText("Lagos, Nigeria")).toBeInTheDocument();

    expect(
      screen.getByText(/Build user interfaces/)
    ).toBeInTheDocument();

    expect(
      screen.getByText("Prepare for technical interview.")
    ).toBeInTheDocument();

    expect(mockGetApplicationById).toHaveBeenCalledWith(
      "application-1"
    );
    expect(mockGetApplicationById).toHaveBeenCalledTimes(1);
  });

  it("should display formatted dates", async () => {
    mockGetApplicationById.mockResolvedValue(mockApplication);

    render(<ApplicationDetailsPage />);

    await screen.findByRole("heading", {
      name: "Frontend Developer",
    });

    expect(
      screen.getByText(
        new Date(mockApplication.appliedAt!).toLocaleDateString()
      )
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        new Date(mockApplication.createdAt).toLocaleDateString()
      )
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        new Date(mockApplication.updatedAt).toLocaleDateString()
      )
    ).toBeInTheDocument();
  });

  it("should display fallback values for missing optional fields", async () => {
    const applicationWithoutOptionalFields = {
      ...mockApplication,
      location: null,
      appliedAt: null,
      jobDescription: null,
      notes: null,
      jobUrl: null,
    } as Application;

    mockGetApplicationById.mockResolvedValue(
      applicationWithoutOptionalFields
    );

    render(<ApplicationDetailsPage />);

    await screen.findByRole("heading", {
      name: "Frontend Developer",
    });

    expect(screen.getAllByText("Not specified")).toHaveLength(2);
    
    expect(
      screen.getByText("No description provided.")
    ).toBeInTheDocument();
    expect(screen.getByText("No notes added.")).toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: "View Job Posting" })
    ).not.toBeInTheDocument();
  });

  it("should display a missing ID error when applicationId is unavailable", async () => {
    mockUseParams.mockReturnValue({});

    render(<ApplicationDetailsPage />);

    expect(
      await screen.findByText("Application ID is missing.")
    ).toBeInTheDocument();

    expect(mockGetApplicationById).not.toHaveBeenCalled();

    expect(
      screen.getByRole("button", {
        name: "Back to Applications",
      })
    ).toBeInTheDocument();
  });

  it("should display an error when fetching application details fails", async () => {
    mockGetApplicationById.mockRejectedValue(
      new Error("Network error")
    );

    render(<ApplicationDetailsPage />);

    expect(
      await screen.findByText(
        "Failed to load application details."
      )
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Back to Applications",
      })
    ).toBeInTheDocument();
  });

  it("should display a not found message when the API returns no application", async () => {
    mockGetApplicationById.mockResolvedValue(
      null as unknown as Application
    );

    render(<ApplicationDetailsPage />);

    expect(
      await screen.findByText("Application not found.")
    ).toBeInTheDocument();
  });

  it("should navigate back to applications when the back button is clicked", async () => {
    const user = userEvent.setup();

    mockGetApplicationById.mockResolvedValue(mockApplication);

    render(<ApplicationDetailsPage />);

    await screen.findByRole("heading", {
      name: "Frontend Developer",
    });

    await user.click(
      screen.getByRole("button", {
        name: /Back to Applications/,
      })
    );

    expect(mockNavigate).toHaveBeenCalledWith("/applications");
  });
});
