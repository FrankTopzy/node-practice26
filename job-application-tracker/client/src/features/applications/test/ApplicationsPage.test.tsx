
import { render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import ApplicationsPage from "../pages/ApplicationsPage";
import useApplications from "../hooks/useApplications";
import type { Application } from "../application.types";
import { createApplication, updateApplication, deleteApplication, } from "../application.service";

//import { useNavigate } from "react-router-dom";

const mocks = vi.hoisted(() => ({
  fetchApplications: vi.fn(),
  setApplications: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock("../hooks/useApplications", () => ({
  default: vi.fn(),
}));

vi.mock("../application.service", () => ({
  createApplication: vi.fn(),
  updateApplication: vi.fn(),
  deleteApplication: vi.fn(),
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();

  return {
    ...actual,
    useNavigate: () => mocks.navigate,
  };
});

vi.mock("../../../components/layout/DashboardLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

vi.mock("../components/ApplicationForm", () => ({
  default: ({
    onSubmit,
    submitLabel,
    initialData,
    isSubmitting,
  }: {
    onSubmit: (data: any) => void;
    submitLabel: string;
    initialData?: any;
    isSubmitting?: boolean;
  }) => (
    <div>
      <p>{initialData?.company ?? "New application"}</p>

      <p data-testid="initial-applied-date">
        {initialData?.appliedAt ?? "EMPTY_DATE"}
      </p>

      <button
        disabled={isSubmitting}
        onClick={() =>
          onSubmit(
            initialData
              ? {
                  company: "Amazon",
                  jobTitle: "Fullstack Developer",
                  status: "INTERVIEW",
                }
              : {
                  company: "Microsoft",
                  jobTitle: "Frontend Developer",
                  status: "APPLIED",
                }
          )
        }
      >
        {submitLabel}
      </button>
    </div>
  ),
}));

const mockApplications: Application[] = [
  {
    id: "app-1",
    userId: "user-1",
    company: "Google",
    jobTitle: "Frontend Developer",
    status: "APPLIED",
    location: "Lagos",
    appliedAt: "2026-12-01T00:00:00.000Z",
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    jobUrl: null,
    jobDescription: null,
    notes: null,
  },
  {
    id: "app-2",
    userId: "user-1",
    company: "Microsoft",
    jobTitle: "Backend Developer",
    status: "INTERVIEW",
    location: "Abuja",
    appliedAt: null,
    createdAt: "2026-12-05T00:00:00.000Z",
    updatedAt: "2026-12-05T00:00:00.000Z",
    jobUrl: null,
    jobDescription: null,
    notes: null,
  },
];

describe("ApplicationsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useApplications).mockReturnValue({
      applications: mockApplications,
      isLoading: false,
      error: null,
      fetchApplications: mocks.fetchApplications,
      setApplications: mocks.setApplications,
    } as ReturnType<typeof useApplications>);

    mocks.fetchApplications.mockResolvedValue(undefined);
    

    vi.mocked(createApplication).mockResolvedValue(mockApplications[0]!);

    vi.mocked(updateApplication).mockResolvedValue(mockApplications[0]!);

    vi.mocked(deleteApplication).mockResolvedValue(undefined);
  });


  it("should render the applications list", () => {
    render(<ApplicationsPage />);

    expect(screen.getByRole("heading", { name: "Applications" })).toBeInTheDocument();

    expect(screen.getByText("Google")).toBeInTheDocument();
    expect(screen.getByText("Microsoft")).toBeInTheDocument();

    expect(screen.getByText("Frontend Developer")).toBeInTheDocument();
    expect(screen.getByText("Backend Developer")).toBeInTheDocument();
  });


  it("should display a loading message while applications are loading", () => {
    vi.mocked(useApplications).mockReturnValue({
      applications: [],
      isLoading: true,
      error: null,
      fetchApplications: mocks.fetchApplications,
      setApplications: mocks.setApplications,
    } as ReturnType<typeof useApplications>);

    render(<ApplicationsPage />);

    expect(screen.getByText("Loading applications...")).toBeInTheDocument();
  });


  it("should display an empty state when there are no applications", () => {
    vi.mocked(useApplications).mockReturnValue({
      applications: [],
      isLoading: false,
      error: null,
      fetchApplications: mocks.fetchApplications,
      setApplications: mocks.setApplications,
    } as ReturnType<typeof useApplications>);

    render(<ApplicationsPage />);

    expect(screen.getByText("No Applications Yet")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Add Your First Application" })
    ).toBeInTheDocument();
  });


  it("should display an error when fetching applications fails", () => {
    vi.mocked(useApplications).mockReturnValue({
      applications: [],
      isLoading: false,
      error: "Failed to fetch applications",
      fetchApplications: mocks.fetchApplications,
      setApplications: mocks.setApplications,
    } as ReturnType<typeof useApplications>);

    render(<ApplicationsPage />);

    expect(
      screen.getByText("Failed to fetch applications")
    ).toBeInTheDocument();

    expect(screen.queryByText("No Applications Yet")).not.toBeInTheDocument();
  });


  it("should filter applications by company name", async () => {
    const user = userEvent.setup();

    render(<ApplicationsPage />);

    const searchInput = screen.getByPlaceholderText(
      "Search by company or job title..."
    );

    await user.type(searchInput, "Google");

    await waitFor(() => {
      expect(screen.getByText("Google")).toBeInTheDocument();
      expect(screen.queryByText("Microsoft")).not.toBeInTheDocument();
    });
  });


  it("should filter applications by status", async () => {
    const user = userEvent.setup();

    render(<ApplicationsPage />);

    const [statusSelect] = screen.getAllByRole("combobox");

    await user.selectOptions(statusSelect, "INTERVIEW");

    expect(screen.getByText("Microsoft")).toBeInTheDocument();
    expect(screen.queryByText("Google")).not.toBeInTheDocument();
  });


  it("should sort applications by oldest first", async () => {
    const user = userEvent.setup();

    render(<ApplicationsPage />);

    const [, sortSelect] = screen.getAllByRole("combobox");

    await user.selectOptions(sortSelect, "OLDEST");

    const rows = screen.getAllByRole("row");

    expect(rows[1]).toHaveTextContent("Google");
    expect(rows[2]).toHaveTextContent("Microsoft");
  });


  it("should sort applications alphabetically by company", async () => {
    const user = userEvent.setup();

    render(<ApplicationsPage />);

    const [, sortSelect] = screen.getAllByRole("combobox");

    await user.selectOptions(sortSelect, "COMPANY");

    const rows = screen.getAllByRole("row");

    expect(rows[1]).toHaveTextContent("Google");
    expect(rows[2]).toHaveTextContent("Microsoft");
  });


  it("should create an application and refresh the list", async () => {
    const user = userEvent.setup();

    render(<ApplicationsPage />);

    await user.click(
      screen.getByRole("button", { name: "Add Application" })
    );

    await user.click(
      screen.getByRole("button", { name: "Create Application" })
    );

    await waitFor(() => {
      expect(createApplication).toHaveBeenCalledWith({
        company: "Microsoft",
        jobTitle: "Frontend Developer",
        status: "APPLIED",
      });

      expect(mocks.fetchApplications).toHaveBeenCalled();
    });
  });


  it("should display an error when application creation fails", async () => {
    const user = userEvent.setup();

    vi.mocked(createApplication).mockRejectedValue(
      new Error("Failed to create application")
    );

    render(<ApplicationsPage />);

    await user.click(
      screen.getByRole("button", { name: "Add Application" })
    );

    await user.click(
      screen.getByRole("button", { name: "Create Application" })
    );

    expect(
      await screen.findByText(
        "Failed to create application. Please try again."
      )
    ).toBeInTheDocument();
  });

  it("should update an application successfully", async () => {
    const user = userEvent.setup();

    render(<ApplicationsPage />);

    const editButtons = screen.getAllByRole("button", {
      name: "Edit",
    });

    await user.click(editButtons[0]!);

    expect(screen.getByText("Edit Application")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Update Application",
      })
    );

    await waitFor(() => {
      expect(updateApplication).toHaveBeenCalledWith(
        "app-2",
        {
          company: "Amazon",
          jobTitle: "Fullstack Developer",
          status: "INTERVIEW",
        }
      );

      expect(mocks.fetchApplications).toHaveBeenCalled();
    });
  });

  it("should display an error when application update fails", async () => {
    const user = userEvent.setup();

    vi.mocked(updateApplication).mockRejectedValueOnce(
      new Error("Update failed")
    );

    render(<ApplicationsPage />);

    const editButtons = screen.getAllByRole("button", {
      name: "Edit",
    });

    await user.click(editButtons[0]!);

    await user.click(
      screen.getByRole("button", {
        name: "Update Application",
      })
    );

    expect(
      await screen.findByText(
        "Failed to update application. Please try again."
      )
    ).toBeInTheDocument();

    expect(updateApplication).toHaveBeenCalledWith(
      "app-2",
      {
        company: "Amazon",
        jobTitle: "Fullstack Developer",
        status: "INTERVIEW",
      }
    );
  });


  it("should delete an application successfully", async () => {
    const user = userEvent.setup();

    vi.spyOn(window, "confirm").mockReturnValue(true);

    render(<ApplicationsPage />);

    const deleteButtons = screen.getAllByRole("button", {
      name: "Delete application",
    });

    await user.click(deleteButtons[0]!);

    await waitFor(() => {
      expect(deleteApplication).toHaveBeenCalledWith("app-2");
      expect(mocks.fetchApplications).toHaveBeenCalled();
    });
  });

  it("should not delete an application when confirmation is cancelled", async () => {
    const user = userEvent.setup();

    vi.spyOn(window, "confirm").mockReturnValue(false);

    render(<ApplicationsPage />);

    const deleteButtons = screen.getAllByRole("button", {
      name: "Delete application",
    });

    await user.click(deleteButtons[0]!);

    expect(window.confirm).toHaveBeenCalledWith(
      "Are you sure you want to delete this application?"
    );

    expect(deleteApplication).not.toHaveBeenCalled();
  });

  it("should display an error when application deletion fails", async () => {
    const user = userEvent.setup();

    vi.spyOn(window, "confirm").mockReturnValue(true);

    vi.mocked(deleteApplication).mockRejectedValueOnce(
      new Error("Delete failed")
    );

    render(<ApplicationsPage />);

    const deleteButtons = screen.getAllByRole("button", {
      name: "Delete application",
    });

    await user.click(deleteButtons[0]!);

    expect(
      await screen.findByText(
        "Failed to delete application. Please try again."
      )
    ).toBeInTheDocument();

    expect(deleteApplication).toHaveBeenCalledWith("app-2");
  });


  it("should restore previous applications when an update fails", async () => {
    const user = userEvent.setup();

    vi.mocked(updateApplication).mockRejectedValueOnce(
      new Error("Update failed")
    );

    render(<ApplicationsPage />);

    const editButtons = screen.getAllByRole("button", {
      name: "Edit",
    });

    await user.click(editButtons[0]!);

    await user.click(
      screen.getByRole("button", {
        name: "Update Application",
      })
    );

    await waitFor(() => {
      expect(mocks.setApplications).toHaveBeenCalledTimes(2);
    });

    const [optimisticUpdate, rollback] =  mocks.setApplications.mock.calls;

    expect(typeof optimisticUpdate![0]).toBe("function");

    expect(rollback![0]).toEqual(mockApplications);
  });

  it("should optimistically update an application before the API responds", async () => {
    const user = userEvent.setup();

    let resolveUpdate!: (value: any) => void;

    vi.mocked(updateApplication).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveUpdate = resolve;
        })
    );

    render(<ApplicationsPage />);

    const editButtons = screen.getAllByRole("button", {
      name: "Edit",
    });

    await user.click(editButtons[0]!);

    await user.click(
      screen.getByRole("button", {
        name: "Update Application",
      })
    );

    const optimisticUpdate = mocks.setApplications.mock.calls[0]![0];

    expect(typeof optimisticUpdate).toBe("function");

    const updatedApplications = (
      optimisticUpdate as (apps: typeof mockApplications) => typeof mockApplications
    )(mockApplications);

    expect(updatedApplications[1]).toMatchObject({
      company: "Amazon",
      jobTitle: "Fullstack Developer",
      status: "INTERVIEW",
    });

    await act(async () => {
      resolveUpdate(mockApplications[1]!);
    });
  });

  it("should disable the update button while submitting", async () => {
    const user = userEvent.setup();

    let resolveUpdate!: (value: any) => void;

    vi.mocked(updateApplication).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveUpdate = resolve;
        })
    );

    render(<ApplicationsPage />);

    const editButtons = screen.getAllByRole("button", {
      name: "Edit",
    });

    await user.click(editButtons[0]!);

    const updateButton = screen.getByRole("button", {
      name: "Update Application",
    });

    await user.click(updateButton);

    expect(updateButton).toBeDisabled();

    resolveUpdate(mockApplications[1]!);

    await waitFor(() => {
      expect(updateApplication).toHaveBeenCalled();
    });
  });


  it("should display the application form when Add Application is clicked", async () => {
    const user = userEvent.setup();

    render(<ApplicationsPage />);

    await user.click(
      screen.getByRole("button", {
        name: "Add Application",
      })
    );

    expect(
      screen.getByRole("button", {
        name: "Create Application",
      })
    ).toBeInTheDocument();
  });

  it("should navigate to the application details page when View is clicked", async () => {
    const user = userEvent.setup();

    render(<ApplicationsPage />);

    const viewButtons = screen.getAllByRole("button", {
      name: "View",
    });

    await user.click(viewButtons[0]!);

    expect(mocks.navigate).toHaveBeenCalledWith(
      `/applications/${mockApplications[1].id}`
    );
  });

  it("should use an empty applied date when the application has no applied date", async () => {
    const user = userEvent.setup();

    const applicationWithoutDate = {
      ...mockApplications[1]!,
      appliedAt: null,
    };

    vi.mocked(useApplications).mockReturnValue({
      applications: [applicationWithoutDate],
      isLoading: false,
      error: null,
      fetchApplications: mocks.fetchApplications,
      setApplications: mocks.setApplications,
    } as ReturnType<typeof useApplications>);

    render(<ApplicationsPage />);

    await user.click(screen.getByRole("button", { name: "Edit" }));

    expect(screen.getByTestId("initial-applied-date"))
      .toHaveTextContent("EMPTY_DATE");
  });

});
