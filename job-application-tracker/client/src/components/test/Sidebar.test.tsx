
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Sidebar from "../layout/Sidebar";

const renderSidebar = (initialRoute = "/dashboard") => {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <Sidebar />
    </MemoryRouter>
  );
};

describe("Sidebar", () => {
  it("should render the JobTracker heading", () => {
    renderSidebar();

    expect(
      screen.getByRole("heading", { name: "JobTracker" })
    ).toBeInTheDocument();
  });

  it("should render Dashboard and Applications navigation links", () => {
    renderSidebar();

    expect(screen.getByRole("link", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Applications" })).toBeInTheDocument();
  });

  it("should apply active styling to Dashboard link on dashboard route", () => {
    renderSidebar("/dashboard");

    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveClass(
      "bg-slate-700",
      "text-white"
    );
  });

  it("should apply active styling to Applications link on applications route", () => {
    renderSidebar("/applications");

    expect(screen.getByRole("link", { name: "Applications" })).toHaveClass(
      "bg-slate-700",
      "text-white"
    );
  });

  it("should apply inactive styling to Applications link on dashboard route", () => {
    renderSidebar("/dashboard");

    expect(screen.getByRole("link", { name: "Applications" })).toHaveClass(
      "text-slate-300"
    );
  });

  it("should apply inactive styling to Dashboard link on applications route", () => {
    renderSidebar("/applications");

    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveClass(
      "text-slate-300"
    );
  });
});
