import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ContactPage from "@/app/contact/page";
import { facts } from "@/data/facts";

vi.mock("@/components/contact/contact-method-card", () => ({
  ContactMethodCard: () => null,
}));

vi.mock("@/components/contact/ai-editor-modal", () => ({
  AIEditorModal: () => null,
}));

describe("Contact page", () => {
  it("uses the same availability as the recruiter page and identifies autofill fields", () => {
    render(<ContactPage />);
    expect(screen.getByText(facts.professional.availability)).toBeVisible();
    expect(screen.getByLabelText("Name")).toHaveAttribute("autocomplete", "name");
    expect(screen.getByLabelText("Email")).toHaveAttribute("autocomplete", "email");
  });

  it("links errors after interaction and clears them on correction", () => {
    render(<ContactPage />);
    const email = screen.getByLabelText("Email");
    expect(email).toHaveAttribute("aria-invalid", "false");
    expect(email).not.toHaveAttribute("aria-describedby");
    fireEvent.change(email, { target: { value: "incomplete" } });
    fireEvent.blur(email);
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAccessibleDescription("Invalid email address");
    fireEvent.change(email, { target: { value: "visitor@example.org" } });
    expect(email).toHaveAttribute("aria-invalid", "false");
    expect(email).not.toHaveAttribute("aria-describedby");
  });

  it("focuses the first invalid field without sending a request", () => {
    render(<ContactPage />);
    const submit = screen.getByRole("button", { name: "Send Message" });
    expect(submit).toBeEnabled();
    const form = submit.closest("form");
    if (!form) throw new Error("Missing contact form");
    const send = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("Unexpected request"));
    try {
      fireEvent.submit(form);
      expect(screen.getByLabelText("Name")).toHaveFocus();
      expect(screen.getByLabelText("Message")).toHaveAccessibleDescription(
        "Message must be at least 10 characters"
      );
      expect(send).not.toHaveBeenCalled();
    } finally {
      send.mockRestore();
    }
  });
});
