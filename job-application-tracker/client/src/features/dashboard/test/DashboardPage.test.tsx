
import type { ReactNode } from "react";
import {
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import DashboardPage from "../pages/DashboardPage";
import { getDashboardStats } from "../dashboard.service";
import type { DashboardStats } from "../dashboard.types";

const { mockNavigate, mockUseAuth } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockUseAuth: vi.fn(),
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("react-router-dom")>();

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("../../auth/AuthContext", () => ({
  useAuth: mockUseAuth,
}));

vi.mock("../../../components/layout/DashboardLayout", () => ({
  default: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
}));

vi.mock("../dashboard.service", () => ({
  getDashboardStats: vi.fn(),
}));

const mockGetDashboardStats = vi.mocked(getDashboardStats);

const mockStats = {
  totalApplications: 10,
  totalInterviews: 3,
  upcomingInterviews: 2,
  applicationsByStatus: {
    WISHLIST: 2,
    APPLIED: 3,
    ASSESSMENT: 1,
    INTERVIEW: 2,
    OFFER: 1,
    REJECTED: 0,
    WITHDRAWN: 1,
  },
  recentApplications: [
    {
      id: "application-1",
      company: "Google",
      jobTitle: "Frontend Developer",
      status: "INTERVIEW",
      createdAt: "2026-12-10T00:00:00.000Z",
    },
    {
      id: "application-2",
      company: "Microsoft",
      jobTitle: "Backend Developer",
      status: "APPLIED",
      createdAt: "2026-12-09T00:00:00.000Z",
    },
  ],
} as DashboardStats;

const mockDashboardResponse = (stats: DashboardStats) => ({
  message: "Dashboard statistics retrieved successfully",
  stats,
});

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseAuth.mockReturnValue({
      user: { id: "user-1", name: "Temitope" },
      logout: vi.fn().mockResolvedValue(undefined),
    });
  });

  it("should display the loading state while fetching dashboard statistics", () => {
    mockGetDashboardStats.mockReturnValue(
      new Promise(() => {})
    );

    render(<DashboardPage />);

    expect(
      screen.getByText("Loading dashboard...")
    ).toBeInTheDocument();
  });

  it("should display the user's name and dashboard statistics", async () => {
    mockGetDashboardStats.mockResolvedValue(
      mockDashboardResponse(mockStats)
    );

    render(<DashboardPage />);

    expect(
      await screen.findByRole("heading", {
        name: "Welcome, Temitope",
      })
    ).toBeInTheDocument();

    expect(
      within(screen.getByText("Total Applications").parentElement!)
        .getByText("10")
    ).toBeInTheDocument();

    expect(
      within(screen.getByText("Total Interviews").parentElement!)
        .getByText("3")
    ).toBeInTheDocument();

    expect(
      within(screen.getByText("Upcoming Interviews").parentElement!)
        .getByText("2")
    ).toBeInTheDocument();
  });

  it("should display all application status counts", async () => {
    mockGetDashboardStats.mockResolvedValue(
      mockDashboardResponse(mockStats)
    );

    render(<DashboardPage />);

    expect(
      await screen.findByText("Applications by Status")
    ).toBeInTheDocument();

    const statusLabels = [
      "Wishlist",
      "Applied",
      "Assessment",
      "Interview",
      "Offer",
      "Rejected",
      "Withdrawn",
    ];

    statusLabels.forEach((label) => {
      expect(screen.getByText(label)).toBeInTheDocument();
    });
  });

  it("should display recent applications", async () => {
    mockGetDashboardStats.mockResolvedValue(
      mockDashboardResponse(mockStats)
    );

    render(<DashboardPage />);

    expect(
      await screen.findByText("Recent Applications")
    ).toBeInTheDocument();

    expect(screen.getByText("Google")).toBeInTheDocument();
    expect(screen.getByText("Frontend Developer")).toBeInTheDocument();
    expect(screen.getByText("Microsoft")).toBeInTheDocument();
    expect(screen.getByText("Backend Developer")).toBeInTheDocument();

    expect(screen.getByText("INTERVIEW")).toBeInTheDocument();
    expect(screen.getByText("APPLIED")).toBeInTheDocument();
  });

  it("should display an empty state when there are no recent applications", async () => {
    mockGetDashboardStats.mockResolvedValue(
      mockDashboardResponse({
        ...mockStats,
        recentApplications: [],
      })
    );

    render(<DashboardPage />);

    expect(
      await screen.findByText(
        "You haven't added any applications yet."
      )
    ).toBeInTheDocument();
  });

  it("should handle zero applications without errors", async () => {
    mockGetDashboardStats.mockResolvedValue(
      mockDashboardResponse({
        ...mockStats,
        totalApplications: 0,
        totalInterviews: 0,
        upcomingInterviews: 0,
        applicationsByStatus: {
          WISHLIST: 0,
          APPLIED: 0,
          ASSESSMENT: 0,
          INTERVIEW: 0,
          OFFER: 0,
          REJECTED: 0,
          WITHDRAWN: 0,
        },
        recentApplications: [],
      })
    );

    render(<DashboardPage />);

    expect(
      await screen.findByText("Total Applications")
    ).toBeInTheDocument();

    expect(
      screen.getByText("You haven't added any applications yet.")
    ).toBeInTheDocument();
  });

  it("should display an error when fetching dashboard statistics fails", async () => {
    mockGetDashboardStats.mockRejectedValue(
      new Error("Network error")
    );

    render(<DashboardPage />);

    expect(
      await screen.findByText(
        "Failed to load dashboard statistics."
      )
    ).toBeInTheDocument();
  });

  it("should navigate to applications when View all is clicked", async () => {
    const user = userEvent.setup();

    mockGetDashboardStats.mockResolvedValue(
      mockDashboardResponse(mockStats)
    );

    render(<DashboardPage />);

    await user.click(
      await screen.findByRole("button", {
        name: "View all",
      })
    );

    expect(mockNavigate).toHaveBeenCalledWith("/applications");
  });

  it("should logout successfully and navigate to login", async () => {
    const user = userEvent.setup();
    const mockLogout = vi.fn().mockResolvedValue(undefined);

    mockUseAuth.mockReturnValue({
      user: { id: "user-1", name: "Temitope" },
      logout: mockLogout,
    });

    mockGetDashboardStats.mockResolvedValue(
      mockDashboardResponse(mockStats)
    );

    render(<DashboardPage />);

    await user.click(
      screen.getByRole("button", { name: "Logout" })
    );

    await waitFor(() => {
      expect(mockLogout).toHaveBeenCalledTimes(1);
      expect(mockNavigate).toHaveBeenCalledWith("/login", {
        replace: true,
      });
    });
  });

  it("should display an alert when logout fails", async () => {
    const user = userEvent.setup();

    const mockLogout = vi.fn().mockRejectedValue(
      new Error("Logout failed")
    );

    const alertSpy = vi
      .spyOn(window, "alert")
      .mockImplementation(() => {});

    mockUseAuth.mockReturnValue({
      user: { id: "user-1", name: "Temitope" },
      logout: mockLogout,
    });

    mockGetDashboardStats.mockResolvedValue(
      mockDashboardResponse(mockStats)
    );

    render(<DashboardPage />);

    await user.click(
      screen.getByRole("button", { name: "Logout" })
    );

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith(
        "Logout failed. Please try again."
      );
    });

    expect(mockNavigate).not.toHaveBeenCalled();

    alertSpy.mockRestore();
  });
});
