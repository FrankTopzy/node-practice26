
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import DashboardLayout from "../layout/DashboardLayout";

describe("DashboardLayout", () => {
  it("should render the Sidebar", () => {
    render(
      <MemoryRouter>
        <DashboardLayout>
          <p>Dashboard Content</p>
        </DashboardLayout>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "JobTracker" })).toBeInTheDocument();
  });

  it("should render children inside the main element", () => {
    render(
      <MemoryRouter>
        <DashboardLayout>
          <p>Dashboard Content</p>
        </DashboardLayout>
      </MemoryRouter>
    );

    expect(screen.getByRole("main")).toContainElement(
      screen.getByText("Dashboard Content")
    );
  });

  it("should render the expected layout structure", () => {
    const { container } = render(
      <MemoryRouter>
        <DashboardLayout>
          <p>Dashboard Content</p>
        </DashboardLayout>
      </MemoryRouter>
    );

    expect(container.firstChild).toHaveClass("flex", "min-h-screen", "bg-slate-50");
    expect(screen.getByRole("main")).toHaveClass("flex-1", "p-8");
  });
});
