import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { StatusHero } from "@/components/status/StatusHero";

describe("StatusHero", () => {
  const props = {
    title: "Live Status & Roadmap",
    subtitle: "Transparent build snapshot",
    resumeHref: "/assets/Omer_Akben_Resume.pdf",
    onOpenChat: vi.fn(),
  };

  it("renders hero copy", () => {
    render(<StatusHero {...props} />);

    expect(screen.getByRole("heading", { name: props.title })).toBeVisible();
    expect(screen.getByText(props.subtitle)).toBeVisible();
  });

  it("opens Ozzy in place and offers a direct PDF download", () => {
    render(<StatusHero {...props} />);

    fireEvent.click(screen.getByRole("button", { name: /open chat/i }));
    expect(props.onOpenChat).toHaveBeenCalledOnce();
    const resume = screen.getByRole("link", { name: /download resume/i });
    expect(resume).toHaveAttribute("href", props.resumeHref);
    expect(resume).toHaveAttribute("download");
  });
});
