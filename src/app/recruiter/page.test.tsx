import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import RecruiterPage from "@/app/recruiter/page";
import { credentials } from "@/data/credentials";
import { facts } from "@/data/facts";

describe("Recruiter page", () => {
  it("shows verified availability, location, work authorization and training", () => {
    const { container } = render(<RecruiterPage />);
    expect(container).toHaveTextContent(facts.professional.availability);
    expect(container).toHaveTextContent(facts.professional.workPreferences.location);
    expect(container).toHaveTextContent(facts.professional.workAuthorization.summary);
    expect(container).toHaveTextContent("AWS Cloud Practitioner Essentials");
    expect(container).not.toHaveTextContent("AWS Certified");
  });

  it("distinguishes each certificate download by its accessible name", () => {
    render(<RecruiterPage />);
    for (const { title, certificateUrl } of credentials) {
      if (!certificateUrl) continue;
      const link = screen.getByRole("link", {
        name: `Download Certificate for ${title}`,
      });
      expect(link).toHaveAttribute("href", certificateUrl);
      expect(link).toHaveAttribute("download");
    }
    for (const link of screen.getAllByRole("link", { name: "Download Resume" })) {
      expect(link).toHaveAttribute("href", "/assets/Omer_Akben_Resume.pdf");
      expect(link).toHaveAttribute("download");
    }
  });
});
