
import { beforeEach, describe, expect, it, vi } from "vitest";
import api from "../../../lib/axios";
import {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
  getApplicationById,
} from "../application.service";
import type {
  Application,
  ApplicationsResponse,
  CreateApplicationData,
} from "../application.types";

vi.mock("../../../lib/axios", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("application.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockApplication = {
    id: "application-123",
    company: "Google",
    jobTitle: "Frontend Developer",
  } as Application;

  const mockApplicationData = {
    company: "Google",
    jobTitle: "Frontend Developer",
  } as CreateApplicationData;

  it("should fetch all applications", async () => {
    const mockResponse = {
      applications: [mockApplication],
    } as ApplicationsResponse;

    vi.mocked(api.get).mockResolvedValue({
      data: mockResponse,
    });

    const result = await getApplications();

    expect(api.get).toHaveBeenCalledWith("/applications");
    expect(result).toEqual(mockResponse);
  });

  it("should create an application and return the created application", async () => {
    vi.mocked(api.post).mockResolvedValue({
      data: {
        message: "Application created",
        application: mockApplication,
      },
    });

    const result = await createApplication(mockApplicationData);

    expect(api.post).toHaveBeenCalledWith(
      "/applications",
      mockApplicationData
    );
    expect(result).toEqual(mockApplication);
  });

  it("should update an application and return the updated application", async () => {
    vi.mocked(api.patch).mockResolvedValue({
      data: {
        message: "Application updated",
        application: mockApplication,
      },
    });

    const result = await updateApplication(
      "application-123",
      mockApplicationData
    );

    expect(api.patch).toHaveBeenCalledWith(
      "/applications/application-123",
      mockApplicationData
    );
    expect(result).toEqual(mockApplication);
  });

  it("should delete an application", async () => {
    vi.mocked(api.delete).mockResolvedValue({
      data: {
        message: "Application deleted",
      },
    });

    await expect(
      deleteApplication("application-123")
    ).resolves.toBeUndefined();

    expect(api.delete).toHaveBeenCalledWith(
      "/applications/application-123"
    );
  });

  it("should fetch an application by ID", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: {
        message: "Application fetched",
        application: mockApplication,
      },
    });

    const result = await getApplicationById("application-123");

    expect(api.get).toHaveBeenCalledWith(
      "/applications/application-123"
    );
    expect(result).toEqual(mockApplication);
  });
});
