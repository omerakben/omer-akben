import {
  ChatSidebarProvider,
  useChatSidebar,
} from "@/lib/chat-sidebar-context";
import { act, render, renderHook, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

describe("ChatSidebarProvider", () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  it("locks scrolling only while the open sidebar is unpinned", () => {
    const { result, unmount } = renderHook(useChatSidebar, {
      wrapper: ChatSidebarProvider,
    });

    act(() => result.current.openSidebar());
    expect(document.body).toHaveClass("overflow-hidden");
    act(() => result.current.setPinned(true));
    expect(document.body).not.toHaveClass("overflow-hidden");
    act(() => result.current.setPinned(false));
    expect(result.current.isOpen).toBe(true);
    expect(document.body).toHaveClass("overflow-hidden");

    unmount();
    expect(document.body).not.toHaveClass("overflow-hidden");
  });

  it("preserves an existing scroll lock when chat closes", () => {
    document.body.classList.add("overflow-hidden");
    try {
      const { result } = renderHook(useChatSidebar, {
        wrapper: ChatSidebarProvider,
      });
      act(() => result.current.openSidebar());
      act(() => result.current.closeSidebar());
      expect(document.body).toHaveClass("overflow-hidden");
    } finally {
      document.body.classList.remove("overflow-hidden");
    }
  });

  describe("Thread ID Generation", () => {
    it("keeps a private in-memory ID when browser storage is blocked", () => {
      const read = vi
        .spyOn(Storage.prototype, "getItem")
        .mockImplementation(() => {
          throw new DOMException("Storage disabled", "SecurityError");
        });
      try {
        const { result } = renderHook(useChatSidebar, {
          wrapper: ChatSidebarProvider,
        });
        expect(result.current.threadId).toMatch(/^thread-[0-9a-f-]{36}$/);
      } finally {
        read.mockRestore();
      }
    });

    it("replaces a legacy shared ID with a fresh conversation", () => {
      localStorage.setItem("chat_thread_id", "thread-main");
      const { result } = renderHook(useChatSidebar, {
        wrapper: ChatSidebarProvider,
      });
      expect(result.current.threadId).not.toBe("thread-main");
      expect(localStorage.getItem("chat_thread_id")).toBe(
        result.current.threadId
      );
    });

    it("generates unique thread ID when localStorage is empty", () => {
      // Create a test component to access the context
      function TestComponent() {
        const { threadId } = useChatSidebar();
        return <div data-testid="thread-id">{threadId}</div>;
      }

      render(
        <ChatSidebarProvider>
          <TestComponent />
        </ChatSidebarProvider>
      );

      const threadId = screen.getByTestId("thread-id").textContent;

      // Should NOT be the old hard-coded default
      expect(threadId).not.toBe("thread-main");

      // Should match pattern thread-[uuid] or thread-[timestamp]-[random]
      expect(threadId).toMatch(/^thread-/);
    });

    it("generates different IDs across multiple instances", () => {
      const ids = new Set<string>();

      function TestComponent() {
        const { threadId } = useChatSidebar();
        // Only collect non-empty IDs (skip initial empty state)
        if (threadId) {
          ids.add(threadId);
        }
        return null;
      }

      // Create multiple instances
      for (let i = 0; i < 10; i++) {
        localStorage.clear();
        const { unmount } = render(
          <ChatSidebarProvider>
            <TestComponent />
          </ChatSidebarProvider>
        );
        unmount();
      }

      // All IDs should be unique
      expect(ids.size).toBe(10);

      // None should be the old default
      ids.forEach((id) => {
        expect(id).not.toBe("thread-main");
      });
    });

    it("persists thread ID to localStorage on first mount", () => {
      function TestComponent() {
        const { threadId } = useChatSidebar();
        return <div data-testid="thread-id">{threadId}</div>;
      }

      render(
        <ChatSidebarProvider>
          <TestComponent />
        </ChatSidebarProvider>
      );

      const threadId = screen.getByTestId("thread-id").textContent;
      const storedId = localStorage.getItem("chat_thread_id");

      // Should be stored in localStorage
      expect(storedId).toBe(threadId);
      expect(storedId).not.toBe("thread-main");
    });

    it("reuses existing thread ID from localStorage", () => {
      const existingId = "thread-14fe54ca-846b-4386-8793-018c5a42790a";
      localStorage.setItem("chat_thread_id", existingId);

      function TestComponent() {
        const { threadId } = useChatSidebar();
        return <div data-testid="thread-id">{threadId}</div>;
      }

      render(
        <ChatSidebarProvider>
          <TestComponent />
        </ChatSidebarProvider>
      );

      const threadId = screen.getByTestId("thread-id").textContent;

      // Should reuse the existing ID
      expect(threadId).toBe(existingId);
    });

    it("newChat() generates fresh unique ID", () => {
      function TestComponent() {
        const { threadId, newChat } = useChatSidebar();
        return (
          <div>
            <div data-testid="thread-id">{threadId}</div>
            <button onClick={newChat} data-testid="new-chat-btn">
              New Chat
            </button>
          </div>
        );
      }

      const { rerender } = render(
        <ChatSidebarProvider>
          <TestComponent />
        </ChatSidebarProvider>
      );

      const initialId = screen.getByTestId("thread-id").textContent;

      // Click new chat button
      act(() => {
        screen.getByTestId("new-chat-btn").click();
      });

      // Force re-render to see the updated ID
      rerender(
        <ChatSidebarProvider>
          <TestComponent />
        </ChatSidebarProvider>
      );

      const newId = localStorage.getItem("chat_thread_id");

      // New ID should be different from initial
      expect(newId).not.toBe(initialId);
      expect(newId).not.toBe("thread-main");
      expect(newId).toMatch(/^thread-/);
    });
  });
});
