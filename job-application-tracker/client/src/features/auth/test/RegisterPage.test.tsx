import RegisterPage from "../pages/RegisterPage";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";




const { mockRegisterUser, mockNavigate } = vi.hoisted(() => ({
  mockRegisterUser: vi.fn(),
  mockNavigate: vi.fn(),
}));


vi.mock("../auth.service", () => ({
  registerUser: mockRegisterUser,
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe("RegisterPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });


  const renderRegisterPage = () => {
    return render(
      <MemoryRouter>
        <RegisterPage/>
      </MemoryRouter>
    )
  }

})
