
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import ApplicationForm from "../components/ApplicationForm";
import type { CreateApplicationData } from "../application.types";

describe("ApplicationForm", () => {
  const mockOnSubmit = vi.fn<(
    data: CreateApplicationData
  ) => Promise<void>>().mockResolvedValue(undefined);


  it("should render all application form fields", () => {
    render(
      <ApplicationForm
        onSubmit={mockOnSubmit}
        isSubmitting={false}
      />
    );

    expect(screen.getByLabelText("Company")).toBeInTheDocument();
    expect(screen.getByLabelText("Job Title")).toBeInTheDocument();
    expect(screen.getByLabelText("Job URL")).toBeInTheDocument();
    expect(screen.getByLabelText("Location")).toBeInTheDocument();
    expect(screen.getByLabelText("Status")).toBeInTheDocument();
    expect(screen.getByLabelText("Applied Date")).toBeInTheDocument();
    expect(screen.getByLabelText("Job Description")).toBeInTheDocument();
    expect(screen.getByLabelText("Notes")).toBeInTheDocument();
  });


  it("should populate fields with initial application data", () => {
    const initialData: CreateApplicationData = {
      company: "Google",
      jobTitle: "Frontend Developer",
      jobUrl: "https://google.com/careers",
      jobDescription: "Build frontend applications",
      location: "Lagos",
      status: "INTERVIEW",
      appliedAt: "2026-12-01",
      notes: "Technical interview pending",
    };

    render(
      <ApplicationForm
        onSubmit={mockOnSubmit}
        isSubmitting={false}
        initialData={initialData}
      />
    );

    expect(screen.getByLabelText("Company")).toHaveValue("Google");
    expect(screen.getByLabelText("Job Title")).toHaveValue("Frontend Developer");
    expect(screen.getByLabelText("Job URL")).toHaveValue("https://google.com/careers");
    expect(screen.getByLabelText("Job Description")).toHaveValue("Build frontend applications");
    expect(screen.getByLabelText("Location")).toHaveValue("Lagos");
    expect(screen.getByLabelText("Status")).toHaveValue("INTERVIEW");
    expect(screen.getByLabelText("Applied Date")).toHaveValue("2026-12-01");
    expect(screen.getByLabelText("Notes")).toHaveValue("Technical interview pending");
  });



  it("should populate fields with initial application data", () => {
    const initialData: CreateApplicationData = {
      company: "Google",
      jobTitle: "Frontend Developer",
      jobUrl: "https://google.com/careers",
      jobDescription: "Build frontend applications",
      location: "Lagos",
      status: "INTERVIEW",
      appliedAt: "2026-12-01",
      notes: "Technical interview pending",
    };

    render(
      <ApplicationForm
        onSubmit={mockOnSubmit}
        isSubmitting={false}
        initialData={initialData}
      />
    );

    expect(screen.getByLabelText("Company")).toHaveValue("Google");
    expect(screen.getByLabelText("Job Title")).toHaveValue("Frontend Developer");
    expect(screen.getByLabelText("Job URL")).toHaveValue("https://google.com/careers");
    expect(screen.getByLabelText("Job Description")).toHaveValue("Build frontend applications");
    expect(screen.getByLabelText("Location")).toHaveValue("Lagos");
    expect(screen.getByLabelText("Status")).toHaveValue("INTERVIEW");
    expect(screen.getByLabelText("Applied Date")).toHaveValue("2026-12-01");
    expect(screen.getByLabelText("Notes")).toHaveValue("Technical interview pending");
  });



  it("should automatically focus the company input on mount", () => {
    render(
      <ApplicationForm
        onSubmit={mockOnSubmit}
        isSubmitting={false}
      />
    );

    expect(screen.getByLabelText("Company")).toHaveFocus();
  });



  it("should update form fields when the user enters values", async () => {
    const user = userEvent.setup();

    render(
      <ApplicationForm
        onSubmit={mockOnSubmit}
        isSubmitting={false}
      />
    );

    await user.type(screen.getByLabelText("Company"), "Amazon");
    await user.type(screen.getByLabelText("Job Title"), "Backend Developer");
    await user.selectOptions(screen.getByLabelText("Status"), "INTERVIEW");
    await user.type(screen.getByLabelText("Location"), "Lagos");
    await user.type(screen.getByLabelText("Notes"), "Follow up next week");

    expect(screen.getByLabelText("Company")).toHaveValue("Amazon");
    expect(screen.getByLabelText("Job Title")).toHaveValue("Backend Developer");
    expect(screen.getByLabelText("Status")).toHaveValue("INTERVIEW");
    expect(screen.getByLabelText("Location")).toHaveValue("Lagos");
    expect(screen.getByLabelText("Notes")).toHaveValue("Follow up next week");
  });


  it("should require company and job title before submission", () => {
    render(
      <ApplicationForm
        onSubmit={mockOnSubmit}
        isSubmitting={false}
      />
    );

    expect(screen.getByLabelText("Company")).toBeRequired();
    expect(screen.getByLabelText("Job Title")).toBeRequired();

    expect(screen.getByLabelText("Job URL")).not.toBeRequired();
    expect(screen.getByLabelText("Location")).not.toBeRequired();

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });



  it("should display the custom submit label", () => {
    render(
      <ApplicationForm
        onSubmit={mockOnSubmit}
        isSubmitting={false}
        submitLabel="Create Application"
      />
    );

    expect(
      screen.getByRole("button", { name: "Create Application" })
    ).toBeInTheDocument();
  });


  it("should disable the submit button and display Saving while submitting", () => {
    render(
      <ApplicationForm
        onSubmit={mockOnSubmit}
        isSubmitting={true}
      />
    );

    const submitButton = screen.getByRole("button", {
      name: "Saving...",
    });

    expect(submitButton).toBeDisabled();
  });



  it("should trim whitespace from form values before submission", async () => {
    const user = userEvent.setup();

    render(
      <ApplicationForm
        onSubmit={mockOnSubmit}
        isSubmitting={false}
      />
    );

    await user.type(screen.getByLabelText("Company"), "  Google  ");
    await user.type(screen.getByLabelText("Job Title"), "  Frontend Developer  ");

    await user.click(
      screen.getByRole("button", { name: "Save Application" })
    );

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          company: "Google",
          jobTitle: "Frontend Developer",
        })
      );
    });
  });


  it("should convert empty optional fields to undefined", async () => {
    const user = userEvent.setup();

    render(
      <ApplicationForm
        onSubmit={mockOnSubmit}
        isSubmitting={false}
      />
    );

    await user.type(screen.getByLabelText("Company"), "Google");
    await user.type(screen.getByLabelText("Job Title"), "Frontend Developer");

    await user.click(screen.getByRole("button", { name: "Save Application" }));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        company: "Google",
        jobTitle: "Frontend Developer",
        jobUrl: undefined,
        jobDescription: undefined,
        location: undefined,
        status: "WISHLIST",
        appliedAt: null,
        notes: undefined,
      });
    });
  });


  it("should convert applied date to ISO format before submission", async () => {
    const user = userEvent.setup();

    render(
      <ApplicationForm
        onSubmit={mockOnSubmit}
        isSubmitting={false}
      />
    );

    await user.type(screen.getByLabelText("Company"), "Google");
    await user.type(screen.getByLabelText("Job Title"), "Frontend Developer");
    await user.type(screen.getByLabelText("Applied Date"), "2026-12-01");

    await user.click(screen.getByRole("button", { name: "Save Application" }));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          appliedAt: "2026-12-01T00:00:00.000Z",
        })
      );
    });
  });


  it("should submit null when applied date is empty", async () => {
    const user = userEvent.setup();

    render(
      <ApplicationForm
        onSubmit={mockOnSubmit}
        isSubmitting={false}
      />
    );

    await user.type(screen.getByLabelText("Company"), "Google");
    await user.type(screen.getByLabelText("Job Title"), "Frontend Developer");

    await user.click(screen.getByRole("button", { name: "Save Application" }));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          appliedAt: null,
        })
      );
    });
  });

});
