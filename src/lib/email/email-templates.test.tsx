import { ContactEmail } from "@/lib/email/contact-email-template";
import { ZoomLinkEmail } from "@/lib/email/templates/ZoomLinkEmail";
import { render } from "react-email";
import { describe, expect, it } from "vitest";

describe("email templates render with react-email", () => {
  it("renders the contact email with escaped user input", async () => {
    const html = await render(
      ContactEmail({
        name: "Test Person",
        email: "person@example.com",
        subject: "Hello <there> & more",
        message: "Line one\nLine two",
      })
    );

    expect(html).toContain("<!DOCTYPE html");
    expect(html).toContain("New Contact Form Message");
    expect(html).toContain("person@example.com");
    expect(html).toContain("Hello &lt;there&gt; &amp; more");
    expect(html).not.toContain("<there>");
    expect(html).toContain("border-top:1px solid #e6ebf1");
    expect(html).toContain('href="https://omerakben.com/contact"');
  });

  it("renders the Zoom email with company and notes", async () => {
    const html = await render(
      ZoomLinkEmail({
        name: "Test Person",
        company: "Example Co",
        conversationNotes: "Talked about AI roles.",
        zoomLink: "https://example.com/zoom",
      })
    );

    expect(html).toContain("Test Person");
    expect(html).toContain("with you at Example Co");
    expect(html).toContain("<title>");
    expect(html).toContain("Talked about AI roles.");
    expect(html).toContain('href="https://example.com/zoom"');
    expect(html).toContain("Join Zoom Meeting");
  });

  it("omits the notes block when there are no notes", async () => {
    const html = await render(
      ZoomLinkEmail({
        name: "Test Person",
        zoomLink: "https://example.com/zoom",
      })
    );

    expect(html).not.toContain("From our conversation:");
    expect(html).not.toContain("with you at");
  });

  it("produces a plain-text version", async () => {
    const text = await render(
      ZoomLinkEmail({
        name: "Test Person",
        zoomLink: "https://example.com/zoom",
      }),
      { plainText: true }
    );

    expect(text).toContain("HI TEST PERSON!");
    expect(text).toContain("https://example.com/zoom");
    expect(text).not.toContain("<table");
  });
});
