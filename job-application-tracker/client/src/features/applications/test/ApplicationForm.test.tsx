
import { render, screen } from "@testing-library/react";
//import userEvent from "@testing-library/user-event";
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

});
