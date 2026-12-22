
import { beforeEach, describe, expect, it, vi } from "vitest";
import api from "../../../lib/axios";
import { getDashboardStats } from "../dashboard.service";
import type { DashboardResponse } from "../dashboard.types";
import type { ApplicationStatus } from "../../applications/application.types";

vi.mock("../../../lib/axios", () => ({
  default: {
    get: vi.fn(),
  },
}));

describe("dashboard.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockResponse: DashboardResponse = {
    message: "Dashboard statistics fetched successfully",
    stats: {
      totalApplications: 3,
      applicationsByStatus: {
        WISHLIST: 0,
        APPLIED: 2,
        ASSESSMENT: 0,
        INTERVIEW: 1,
        OFFER: 0,
        REJECTED: 0,
        WITHDRAWN: 0,
      } satisfies Record<ApplicationStatus, number>,
      totalInterviews: 1,
      upcomingInterviews: 1,
      recentApplications: [
        {
          id: "application-123",
          company: "Google",
          jobTitle: "Frontend Developer",
          status: "APPLIED",
          location: "Lagos",
          createdAt: "2026-12-21T10:00:00.000Z",
        },
      ],
    },
  };

  it("should fetch dashboard statistics", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: mockResponse,
    });

    const result = await getDashboardStats();

    expect(api.get).toHaveBeenCalledWith("/dashboard");
    expect(api.get).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockResponse);
  });

  it("should propagate API errors", async () => {
    const mockError = new Error("Failed to fetch dashboard statistics");

    vi.mocked(api.get).mockRejectedValue(mockError);

    await expect(getDashboardStats()).rejects.toThrow(
      "Failed to fetch dashboard statistics"
    );

    expect(api.get).toHaveBeenCalledWith("/dashboard");
  });
});
