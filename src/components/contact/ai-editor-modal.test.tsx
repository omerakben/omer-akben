import { AIEditorModal } from "@/components/contact/ai-editor-modal";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function startEdit() {
  const pending = Promise.withResolvers<Response>();
  // Deliberately ignore abort so an already queued response can still arrive.
  const fetchEdit = vi.fn<typeof fetch>().mockReturnValueOnce(pending.promise);
  vi.stubGlobal("fetch", fetchEdit);
  const props = { originalText: "Draft", onApply: vi.fn(), onClose: vi.fn() };
  const modal = render(<AIEditorModal {...props} isOpen />);
  fireEvent.click(screen.getByRole("button", { name: /Proofread/ }));
  expect(screen.getByText("Editing your text...")).toBeVisible();
  return {
    ...modal,
    props,
    pending,
    fetchEdit,
    signal: fetchEdit.mock.calls[0][1]?.signal,
  };
}

function result(edited: string) {
  return Response.json({ success: true, data: { edited } });
}

describe("AI editor request lifetime", () => {
  it("ignores an old success while a new draft is being edited", async () => {
    const { props, pending, fetchEdit, signal, rerender } = startEdit();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(props.onClose).toHaveBeenCalledOnce();
    rerender(<AIEditorModal {...props} isOpen={false} />);
    rerender(<AIEditorModal {...props} isOpen originalText="Second draft" />);
    const current = Promise.withResolvers<Response>();
    fetchEdit.mockReturnValueOnce(current.promise);
    fireEvent.click(screen.getByRole("button", { name: /Shorten/ }));

    await act(async () => pending.resolve(result("Stale response")));
    expect(screen.getByText("Editing your text...")).toBeVisible();
    expect(screen.getByRole("button", { name: "Apply Changes" })).toBeDisabled();
    expect(toast.success).not.toHaveBeenCalled();
    expect(signal?.aborted).toBe(true);

    await act(async () => current.resolve(result("Current response")));
    expect(screen.getByRole("textbox", { name: "Edited" })).toHaveValue("Current response");
    fireEvent.click(screen.getByRole("button", { name: "Apply Changes" }));
    expect(props.onApply).toHaveBeenCalledExactlyOnceWith("Current response");
  });

  it("silently discards a late rejection after external close and reopen", async () => {
    const { props, pending, signal, rerender } = startEdit();
    rerender(<AIEditorModal {...props} isOpen={false} />);
    rerender(<AIEditorModal {...props} isOpen />);
    await act(async () => pending.reject(new Error("Late network failure")));
    expect(toast.error).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Proofread/ })).toBeEnabled();
    expect(signal?.aborted).toBe(true);
  });

  it("aborts pending work when navigating away", async () => {
    const { pending, signal, unmount } = startEdit();
    unmount();
    await act(async () => pending.resolve(result("Stale response")));
    expect(toast.success).not.toHaveBeenCalled();
    expect(signal?.aborted).toBe(true);
  });
});
