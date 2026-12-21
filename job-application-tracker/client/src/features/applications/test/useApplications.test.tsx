
import { renderHook, waitFor, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import useApplications from "../hooks/useApplications";
import { getApplications } from "../application.service";
import type {
  Application,
  ApplicationsResponse,
} from "../application.types";

vi.mock("../application.service", () => ({
  getApplications: vi.fn(),
}));

const mockGetApplications = vi.mocked(getApplications);

const mockApplications = [
  {
    id: "1",
    company: "Google",
    jobTitle: "Frontend Developer",
    status: "APPLIED",
  },
] as Application[];

const mockResponse = {
  applications: mockApplications,
} as ApplicationsResponse;

describe("useApplications", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should initialize with empty applications and loading state", () => {
    mockGetApplications.mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useApplications());

    expect(result.current.applications).toEqual([]);
    expect(result.current.isLoading).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it("should fetch applications successfully on mount", async () => {
    mockGetApplications.mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useApplications());

    await waitFor(() => {
      expect(result.current.applications).toEqual(mockApplications);
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(mockGetApplications).toHaveBeenCalledTimes(1);
  });

  it("should set an error when fetching applications fails", async () => {
    mockGetApplications.mockRejectedValue(new Error("Network error"));

    const { result } = renderHook(() => useApplications());

    await waitFor(() => {
      expect(result.current.error).toBe(
        "Failed to load applications. Please try again."
      );
    });

    expect(result.current.applications).toEqual([]);
    expect(result.current.isLoading).toBe(false);
  });

  it("should clear the previous error after a successful retry", async () => {
    mockGetApplications
      .mockRejectedValueOnce(new Error("Network error"))
      .mockResolvedValueOnce(mockResponse);

    const { result } = renderHook(() => useApplications());

    await waitFor(() => {
      expect(result.current.error).not.toBeNull();
    });

    await act(async () => {
      await result.current.fetchApplications();
    });

    expect(result.current.applications).toEqual(mockApplications);
    expect(result.current.error).toBeNull();
    expect(mockGetApplications).toHaveBeenCalledTimes(2);
  });

  it("should update applications using setApplications", async () => {
    mockGetApplications.mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useApplications());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const updatedApplications = [
      ...mockApplications,
      {
        id: "2",
        company: "Microsoft",
        jobTitle: "Backend Developer",
        status: "INTERVIEW",
      },
    ] as Application[];

    act(() => {
      result.current.setApplications(updatedApplications);
    });

    expect(result.current.applications).toEqual(updatedApplications);
  });

  it("should manually fetch applications again", async () => {
    mockGetApplications.mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useApplications());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.fetchApplications();
    });

    expect(mockGetApplications).toHaveBeenCalledTimes(2);
    expect(result.current.applications).toEqual(mockApplications);
  });
});
