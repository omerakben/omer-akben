"use client";

import { isPersistentThreadId } from "@/lib/mastra/memory/thread-id";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useMemo,
  useState,
} from "react";

const STORAGE_KEYS = {
  PINNED: "sidebar_pinned",
  WIDTH: "sidebar_width",
} as const;

const DEFAULT_WIDTH = 480; // px
export const MIN_WIDTH = 320; // px
export const MAX_WIDTH = 800; // px
const THREAD_STORAGE_KEY = "chat_thread_id";

// The ID is a capability for reading this anonymous conversation.
function generateThreadId() {
  if (crypto.randomUUID) return `thread-${crypto.randomUUID()}`;
  // getRandomValues is also available on non-secure development origins.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
  return `thread-${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

interface ChatSidebarContextType {
  isOpen: boolean;
  isPinned: boolean;
  width: number;
  threadId: string;
  openSidebar: () => void;
  closeSidebar: () => void;
  toggleSidebar: () => void;
  setPinned: (pinned: boolean) => void;
  setWidth: (width: number) => void;
  newChat: () => void;
  clearConversation: () => void;
  setThreadId: (id: string) => void;
}

const ChatSidebarContext = createContext<ChatSidebarContextType | undefined>(
  undefined
);

/** Viewports at least this wide can show the page beside a pinned sidebar. */
const PIN_MEDIA_QUERY = "(min-width: 1024px)";

function getPinQuery(): MediaQueryList | null {
  if (typeof window === "undefined") return null;
  return typeof window.matchMedia === "function"
    ? window.matchMedia(PIN_MEDIA_QUERY)
    : null;
}

export function ChatSidebarProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  // Keep the saved pin when a mobile overlay is closed. Only a visible
  // desktop sidebar can reserve space beside the page.
  const [pinnedPreference, setIsPinnedState] = useState(false);
  const [canPin, setCanPin] = useState(true);
  const isPinned = isOpen && pinnedPreference && canPin;
  const [width, setWidthState] = useState(DEFAULT_WIDTH);
  const [threadId, setThreadIdState] = useState("");

  useEffect(() => {
    const query = getPinQuery();
    if (!query) return;
    const sync = () => setCanPin(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // Load persisted state from localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const savedPinned = localStorage.getItem(STORAGE_KEYS.PINNED);
      if (savedPinned !== null) {
        const isPinnedValue = savedPinned === "true";
        setIsPinnedState(isPinnedValue);

        // If sidebar was pinned, it should be open on mount
        if (isPinnedValue && (getPinQuery()?.matches ?? true)) {
          setIsOpen(true);
        }
      }

      const savedWidth = localStorage.getItem(STORAGE_KEYS.WIDTH);
      if (savedWidth !== null) {
        const parsedWidth = parseInt(savedWidth, 10);
        if (
          !isNaN(parsedWidth) &&
          parsedWidth >= MIN_WIDTH &&
          parsedWidth <= MAX_WIDTH
        ) {
          setWidthState(parsedWidth);
        }
      }
    } catch (error) {
      console.error("[ChatSidebar] Failed to load persisted state:", error);
    }
  }, []);

  // Resizing can turn an open panel into an overlay without a button click.
  useEffect(() => {
    if (!isOpen || isPinned) return;
    const { classList } = document.body;
    if (classList.contains("overflow-hidden")) return;

    classList.add("overflow-hidden");
    return () => classList.remove("overflow-hidden");
  }, [isOpen, isPinned]);

  const openSidebar = useCallback(() => setIsOpen(true), []);

  // /chat redirects to /?chat=open so a shared chat link still opens Ozzy.
  const handledChatIntent = useRef(false);
  useEffect(() => {
    if (handledChatIntent.current) return;
    handledChatIntent.current = true;
    const params = new URLSearchParams(window.location.search);
    if (params.get("chat") === "open") openSidebar();
  }, [openSidebar]);

  const closeSidebar = useCallback(() => {
    if (!isPinned) setIsOpen(false);
  }, [isPinned]);

  const toggleSidebar = useCallback(() => {
    if (isOpen) {
      closeSidebar();
    } else {
      openSidebar();
    }
  }, [isOpen, openSidebar, closeSidebar]);

  const setPinned = useCallback((pinned: boolean) => {
    setIsPinnedState(pinned);

    try {
      localStorage.setItem(STORAGE_KEYS.PINNED, pinned.toString());
    } catch (error) {
      console.error("[ChatSidebar] Failed to persist pinned state:", error);
    }

    if (pinned) setIsOpen(true);
  }, []);

  const setWidth = useCallback((newWidth: number) => {
    // Clamp width to valid range
    const clampedWidth = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, newWidth));
    setWidthState(clampedWidth);

    try {
      localStorage.setItem(STORAGE_KEYS.WIDTH, clampedWidth.toString());
    } catch (error) {
      console.error("[ChatSidebar] Failed to persist width:", error);
    }
  }, []);

  const persistThreadId = useCallback((id: string) => {
    setThreadIdState(id);

    if (typeof window === "undefined") {
      return;
    }

    try {
      localStorage.setItem(THREAD_STORAGE_KEY, id);
    } catch (error) {
      console.error("[ChatSidebar] Failed to persist thread id:", error);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    try {
      const savedThreadId = localStorage.getItem(THREAD_STORAGE_KEY);
      if (isPersistentThreadId(savedThreadId)) {
        setThreadIdState(savedThreadId);
        return;
      }
    } catch {
      setThreadIdState(generateThreadId());
      return;
    }
    persistThreadId(generateThreadId());
  }, [persistThreadId]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== THREAD_STORAGE_KEY) {
        return;
      }

      const newValue = event.newValue;
      if (!isPersistentThreadId(newValue)) {
        return;
      }

      setThreadIdState((current) => {
        if (current === newValue) {
          return current;
        }
        return newValue;
      });
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const newChat = useCallback(() => {
    const newThreadId = generateThreadId();
    persistThreadId(newThreadId);
  }, [persistThreadId]);

  const clearConversation = newChat;

  const setThreadId = useCallback(
    (id: string) => {
      if (isPersistentThreadId(id)) persistThreadId(id);
    },
    [persistThreadId]
  );

  // Memoize context value to prevent unnecessary re-renders of consumers
  const contextValue = useMemo(
    () => ({
      isOpen,
      isPinned,
      width,
      threadId,
      openSidebar,
      closeSidebar,
      toggleSidebar,
      setPinned,
      setWidth,
      newChat,
      clearConversation,
      setThreadId,
    }),
    [
      isOpen,
      isPinned,
      width,
      threadId,
      openSidebar,
      closeSidebar,
      toggleSidebar,
      setPinned,
      setWidth,
      newChat,
      clearConversation,
      setThreadId,
    ]
  );

  return (
    <ChatSidebarContext.Provider value={contextValue}>
      {children}
    </ChatSidebarContext.Provider>
  );
}

export function useChatSidebar() {
  const context = useContext(ChatSidebarContext);
  if (context === undefined) {
    throw new Error("useChatSidebar must be used within ChatSidebarProvider");
  }
  return context;
}
