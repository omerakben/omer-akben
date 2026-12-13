"use client";

import { AIEditorModal } from "@/components/contact/ai-editor-modal";
import {
  CalendarContactCard,
  EmailContactCard,
  GitHubContactCard,
  LinkedInContactCard,
  PhoneContactCard,
} from "@/components/contact/contact-cards";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { facts } from "@/data/facts";
import { MessageSquare, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// Validation limits (matching API schema)
const VALIDATION_LIMITS = {
  name: { min: 1, max: 100 },
  subject: { min: 1, max: 200 },
  message: { min: 10, max: 5000 },
} as const;

// Email regex pattern
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [lastBlurred, setLastBlurred] = useState<keyof typeof formData | null>(null);
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    subject: false,
    message: false,
  });

  // Validation helper functions
  const validateField = (field: keyof typeof formData, value: string) => {
    if (field === "email") {
      if (!value) return "Email is required";
      if (!EMAIL_REGEX.test(value)) return "Invalid email address";
      return null;
    }

    if (field === "name") {
      if (!value || value.length < VALIDATION_LIMITS.name.min)
        return "Name is required";
      if (value.length > VALIDATION_LIMITS.name.max)
        return `Name too long (max ${VALIDATION_LIMITS.name.max} characters)`;
      return null;
    }

    if (field === "subject") {
      if (!value || value.length < VALIDATION_LIMITS.subject.min)
        return "Subject is required";
      if (value.length > VALIDATION_LIMITS.subject.max)
        return `Subject too long (max ${VALIDATION_LIMITS.subject.max} characters)`;
      return null;
    }

    if (field === "message") {
      if (!value || value.length < VALIDATION_LIMITS.message.min)
        return `Message must be at least ${VALIDATION_LIMITS.message.min} characters`;
      if (value.length > VALIDATION_LIMITS.message.max)
        return `Message too long (max ${VALIDATION_LIMITS.message.max} characters)`;
      return null;
    }

    return null;
  };

  const errors = {
    name: validateField("name", formData.name),
    email: validateField("email", formData.email),
    subject: validateField("subject", formData.subject),
    message: validateField("message", formData.message),
  };

  const validationProps = (field: keyof typeof formData) => {
    const invalid = touched[field] && Boolean(errors[field]);
    return {
      "aria-invalid": invalid,
      "aria-describedby": invalid ? `${field}-error` : undefined,
      onFocus: () =>
        setLastBlurred((previous) => (previous === field ? null : previous)),
      onBlur: () => {
        setTouched((previous) => ({ ...previous, [field]: true }));
        setLastBlurred(field);
      },
      onInvalid: () => setTouched((previous) => ({ ...previous, [field]: true })),
    };
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    const firstInvalid = Object.entries(errors).find(([, error]) => error)?.[0];
    if (firstInvalid) {
      setTouched({ name: true, email: true, subject: true, message: true });
      const control = e.currentTarget.elements.namedItem(firstInvalid);
      if (control instanceof HTMLElement) control.focus();
      return;
    }
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to send message");
      }

      toast.success("Message sent successfully! I'll get back to you soon.");
      setFormData({ name: "", email: "", subject: "", message: "" });
      setTouched({ name: false, email: false, subject: false, message: false });
      setLastBlurred(null);
    } catch (error) {
      console.error("Contact Form Error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to send message"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-5xl">
        {/* Page Header */}
        <PageHeader
          icon={MessageSquare}
          title="Let's Connect"
          description="Reach out about AI engineering roles, consulting, or a TUEL walkthrough."
          className="mb-16"
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:items-start">
          {/* Contact Form */}
          <Card className="flex flex-col h-full">
            <CardHeader>
              <h2 className="text-2xl font-bold tracking-tight">Send a Message</h2>
              <p className="text-text-2 text-sm">
                All fields are required. Please write at least{" "}
                {VALIDATION_LIMITS.message.min} characters in your message.
              </p>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <form
                method="post"
                onSubmit={handleSubmit}
                className="flex flex-col h-full space-y-4"
              >
                <div className="sr-only" aria-live="polite" aria-atomic="true">
                  {lastBlurred && errors[lastBlurred]}
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="name"
                      className="block text-sm font-medium text-text-1"
                    >
                      Name
                    </label>
                    <span
                      className={`text-xs ${
                        formData.name.length > VALIDATION_LIMITS.name.max
                          ? "text-text-1"
                          : "text-text-3"
                      }`}
                    >
                      {formData.name.length}/{VALIDATION_LIMITS.name.max}
                    </span>
                  </div>
                  <Input
                    id="name"
                    name="name"
                    {...validationProps("name")}
                    autoComplete="name"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="min-h-12 text-base aria-invalid:border-destructive"
                    required
                  />
                  {touched.name && errors.name && (
                    <p id="name-error" className="mt-1 text-sm text-text-1">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-text-1 mb-2"
                  >
                    Email
                  </label>
                  <Input
                    id="email"
                    name="email"
                    {...validationProps("email")}
                    autoComplete="email"
                    type="email"
                    inputMode="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="your.email@example.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="min-h-12 text-base aria-invalid:border-destructive"
                    required
                  />
                  {touched.email && errors.email && (
                    <p id="email-error" className="mt-1 text-sm text-text-1">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="subject"
                      className="block text-sm font-medium text-text-1"
                    >
                      Subject
                    </label>
                    <span
                      className={`text-xs ${
                        formData.subject.length > VALIDATION_LIMITS.subject.max
                          ? "text-text-1"
                          : "text-text-3"
                      }`}
                    >
                      {formData.subject.length}/{VALIDATION_LIMITS.subject.max}
                    </span>
                  </div>
                  <Input
                    id="subject"
                    name="subject"
                    {...validationProps("subject")}
                    placeholder="What's this about?"
                    value={formData.subject}
                    onChange={(e) =>
                      setFormData({ ...formData, subject: e.target.value })
                    }
                    className="min-h-12 text-base aria-invalid:border-destructive"
                    required
                  />
                  {touched.subject && errors.subject && (
                    <p id="subject-error" className="mt-1 text-sm text-text-1">
                      {errors.subject}
                    </p>
                  )}
                </div>

                <div className="flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="message"
                      className="block text-sm font-medium text-text-1"
                    >
                      Message
                    </label>
                    <span
                      className={`text-xs ${
                        formData.message.length < VALIDATION_LIMITS.message.min
                          ? "text-text-3"
                          : formData.message.length >
                              VALIDATION_LIMITS.message.max
                            ? "text-text-1"
                            : "text-text-3"
                      }`}
                    >
                      {formData.message.length}/{VALIDATION_LIMITS.message.max}
                    </span>
                  </div>
                  <div className="relative flex flex-col">
                    <Textarea
                      id="message"
                      name="message"
                      minLength={VALIDATION_LIMITS.message.min}
                      {...validationProps("message")}
                      placeholder="Tell me more..."
                      className="min-h-[300px] resize-y pb-16 text-base leading-7 aria-invalid:border-destructive"
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      required
                    />
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      className="absolute bottom-3 right-3 min-h-12 rounded-full bg-synth-volt text-synth-volt-fg hover:opacity-90 hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-brand-primary/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                      onClick={() => setIsEditorOpen(true)}
                      disabled={!formData.message.trim() || isSubmitting}
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      AI Editor
                    </Button>
                  </div>
                  {touched.message && errors.message && (
                    <p id="message-error" className="mt-1 text-sm text-text-1">
                      {errors.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="min-h-12 w-full bg-synth-volt text-synth-volt-fg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* AI Editor Modal */}
          <AIEditorModal
            isOpen={isEditorOpen}
            onClose={() => setIsEditorOpen(false)}
            originalText={formData.message}
            onApply={(editedText) => {
              setFormData({ ...formData, message: editedText });
              setIsEditorOpen(false);
            }}
          />

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Methods Grid */}
            <Card>
              <CardHeader>
                <h2 className="text-2xl font-bold tracking-tight">Get In Touch</h2>
                <p className="text-text-2 text-sm">
                  Choose your preferred way to connect
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <LinkedInContactCard delay={0} />
                <GitHubContactCard delay={0.05} />
                <EmailContactCard delay={0.1} />
                <PhoneContactCard delay={0.15} />
              </CardContent>
            </Card>

            {/* Schedule a Call */}
            <CalendarContactCard delay={0.2} />

            {/* Quick FAQs */}
            <Card>
              <CardHeader>
                <h2 className="text-2xl font-bold tracking-tight">Quick FAQs</h2>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="font-medium text-text-1 mb-1">
                    Response Time?
                  </div>
                  <div className="text-sm text-text-3">
                    Usually within 24-48 hours
                  </div>
                </div>
                <div>
                  <div className="font-medium text-text-1 mb-1">
                    Availability?
                  </div>
                  <div className="text-sm text-text-3">
                    {facts.professional.availability}
                  </div>
                </div>
                <div>
                  <div className="font-medium text-text-1 mb-1">
                    Best Way to Reach?
                  </div>
                  <div className="text-sm text-text-3">
                    Email or LinkedIn message
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
