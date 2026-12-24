"use client";

import { AnimatedBlobContainer } from "@/components/animated-blob-container";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { posthog } from "@/lib/analytics/posthog-client";
import {
  MAX_WIDTH,
  MIN_WIDTH,
  useChatSidebar,
} from "@/lib/chat-sidebar-context";
import {
  parseChatTransportError,
  shouldClearChatError,
  silentReplyErrorMessage,
  type ChatFinishEvent,
} from "@/lib/chat/error-utils";
import {
  getMessageText,
  hasVisibleAssistantContent,
} from "@/lib/chat/message-utils";
import type { FollowupSuggestionType } from "@/lib/schemas/followup-schema";
import { cn } from "@/lib/utils";
import { FocusScope } from "@radix-ui/react-focus-scope";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  GripVertical,
  Loader2,
  MessageSquarePlus,
  Pin,
  PinOff,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  type CSSProperties,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { ChatMessage } from "@/components/chat/ChatMessage";
import { ChatSidebarQuickActions } from "@/components/chat/chat-sidebar-quick-actions";
import { ChatSidebarWelcome } from "@/components/chat/chat-sidebar-welcome";

const suggestedQuestions = [
  "Tell me about yourself.",
  "Are you primarily a Software Engineer or an SDET?",
];

const PIN_HINT_STORAGE_KEY = "sidebar_pin_hint_seen_v1";

export function ChatSidebar() {
  const {
    isOpen,
    isPinned,
    width,
    threadId,
    closeSidebar,
    setPinned,
    setWidth,
    newChat,
    clearConversation,
  } = useChatSidebar();
  const pathname = usePathname();
  const [input, setInput] = useState("");
  const [showMessages, setShowMessages] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedMessage, setLastFailedMessage] = useState<string>("");
  const [isResizing, setIsResizing] = useState(false);
  const [suggestions, setSuggestions] = useState<{
    key: string;
    items: FollowupSuggestionType[];
  } | null>(null);
  const [lastFollowupAction, setLastFollowupAction] = useState<string | null>(
    null,
  );
  const [isHydratingThread, setIsHydratingThread] = useState(true);
  const [showPinHint, setShowPinHint] = useState(false);
  const [hasSeenPinHint, setHasSeenPinHint] = useState(true);
  const [pinHintReady, setPinHintReady] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const skipHydrationRef = useRef(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null); // Track scroll container for smart auto-scroll
  const pendingUserMessageRef = useRef("");
  const pendingAutoScrollRef = useRef(false);

  const markPinHintSeen = useCallback(
    (reason: "dismiss" | "pin" = "dismiss") => {
      setHasSeenPinHint(true);
      setShowPinHint(false);

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(PIN_HINT_STORAGE_KEY, "true");
        } catch (error) {
          console.error(
            "[ChatSidebar] Failed to persist pin hint state:",
            error,
          );
        }
      }

      posthog.capture("sidebar.pin_hint", {
        action: reason,
      });
    },
    [],
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const stored = localStorage.getItem(PIN_HINT_STORAGE_KEY) === "true";
      setHasSeenPinHint(stored);
    } catch (error) {
      console.error("[ChatSidebar] Failed to read pin hint state:", error);
    } finally {
      setPinHintReady(true);
    }
  }, []);

  useEffect(() => {
    if (!pinHintReady) return;

    if (isPinned) {
      if (!hasSeenPinHint) {
        markPinHintSeen("pin");
      }
      return;
    }

    if (hasSeenPinHint) {
      setShowPinHint(false);
      return;
    }

    if (typeof window === "undefined") return;

    const mediaMatch = window.matchMedia
      ? window.matchMedia("(min-width: 1024px)").matches
      : window.innerWidth >= 1024;

    if (!mediaMatch) {
      setShowPinHint(false);
      return;
    }

    const timer = window.setTimeout(() => setShowPinHint(true), 1200);
    return () => window.clearTimeout(timer);
  }, [hasSeenPinHint, isPinned, pinHintReady, markPinHintSeen]);

  useEffect(() => {
    if (showPinHint) {
      posthog.capture("sidebar.pin_hint.view");
    }
  }, [showPinHint]);

  const handlePinToggle = useCallback(() => {
    const nextPinned = !isPinned;
    setPinned(nextPinned);

    posthog.capture("sidebar.pin_toggle", {
      action: nextPinned ? "pin" : "unpin",
    });

    if (nextPinned && !hasSeenPinHint) {
      markPinHintSeen("pin");
    }
  }, [hasSeenPinHint, isPinned, markPinHintSeen, setPinned]);

  const dismissPinHint = useCallback(() => {
    if (!hasSeenPinHint) {
      markPinHintSeen("dismiss");
    } else {
      setShowPinHint(false);
    }
  }, [hasSeenPinHint, markPinHintSeen]);

  const MAX_INPUT_LENGTH = 2000; // Character limit for chat input
  const shouldShowPinHint = showPinHint && !isPinned;

  const {
    messages,
    sendMessage,
    status,
    setMessages,
    error: transportError,
  } = useChat({
    id: threadId,
    transport: new DefaultChatTransport({
      api: "/api/chat",
      prepareSendMessagesRequest: ({ id, messages: outgoingMessages }) => {
        const lastMessage = outgoingMessages[outgoingMessages.length - 1];

        if (!lastMessage) {
          throw new Error("No message to send");
        }

        return {
          body: {
            chatId: id,
            message: lastMessage,
          },
        };
      },
    }),
    onError: (chatError) => {
      console.error("[ChatSidebar] Chat error:", chatError);

      if (chatError.name === "AbortError") {
        setError("The request was interrupted. Please try again.");
        if (pendingUserMessageRef.current) {
          setLastFailedMessage(pendingUserMessageRef.current);
        }
        return;
      }

      setError(parseChatTransportError(chatError));
      if (pendingUserMessageRef.current) {
        setLastFailedMessage(pendingUserMessageRef.current);
      }
    },
    onFinish: (event?: ChatFinishEvent) => {
      if (!shouldClearChatError(event)) {
        if (pendingUserMessageRef.current) {
          setLastFailedMessage(pendingUserMessageRef.current);
        }
        return;
      }

      // Leave pendingUserMessageRef set until messages settle. A tool-only
      // turn appends an empty assistant message; clearing here hid the error.
    },
  });

  const isLoading = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (status === "error" && transportError) {
      setError(parseChatTransportError(transportError));
      if (pendingUserMessageRef.current) {
        setLastFailedMessage(pendingUserMessageRef.current);
      }
    }
  }, [status, transportError]);

  useEffect(() => {
    if (
      isHydratingThread ||
      isLoading ||
      status !== "ready" ||
      transportError
    ) {
      return;
    }

    const lastMessage = messages[messages.length - 1];
    if (!lastMessage) {
      return;
    }

    if (lastMessage.role === "assistant") {
      if (hasVisibleAssistantContent(lastMessage)) {
        pendingUserMessageRef.current = "";
        return;
      }

      const lastUser = [...messages]
        .reverse()
        .find((message) => message.role === "user");
      const lastUserText =
        pendingUserMessageRef.current || getMessageText(lastUser);

      setError(silentReplyErrorMessage());
      if (lastUserText) {
        setLastFailedMessage(lastUserText);
      }
      return;
    }

    if (!pendingUserMessageRef.current) {
      return;
    }

    if (lastMessage.role !== "user") {
      pendingUserMessageRef.current = "";
      return;
    }

    setError(silentReplyErrorMessage());
    setLastFailedMessage(pendingUserMessageRef.current);
  }, [isHydratingThread, isLoading, messages, status, transportError]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isHydratingThread || !input.trim()) return;

    const userMessage = input.trim();
    pendingUserMessageRef.current = userMessage;

    setInput("");
    setLastFollowupAction(null);
    setShowMessages(true);
    setError(null); // Clear previous errors
    setLastFailedMessage(userMessage);

    try {
      await sendMessage({
        text: userMessage,
      });
    } catch (err) {
      console.error("Error sending message:", err);
      setError("Failed to send message. Please try again.");
      setLastFailedMessage(userMessage); // Save message for retry
      setInput(userMessage); // Restore input for user to retry
    }
  };

  const handleRetry = async () => {
    if (isHydratingThread || !lastFailedMessage.trim()) return;

    setError(null);
    setInput("");
    pendingUserMessageRef.current = lastFailedMessage;

    try {
      await sendMessage({
        text: lastFailedMessage,
      });
    } catch (err) {
      console.error("Error retrying message:", err);
      setError("Failed to send message. Please try again.");
      setInput(lastFailedMessage); // Restore input again
    }
  };

  const resetConversationState = useCallback(() => {
    setMessages([]);
    setShowMessages(false);
    setSuggestions(null);
    setLastFollowupAction(null);
    setError(null);
    setLastFailedMessage("");
    setInput("");
    pendingUserMessageRef.current = "";
    pendingAutoScrollRef.current = false;
  }, [setMessages, setError, setLastFailedMessage, setInput]);

  const handleSuggestedQuestion = async (question: string) => {
    if (isHydratingThread) {
      return;
    }

    if (!question.trim()) {
      console.warn("[ChatSidebar] Empty question provided");
      return;
    }

    pendingUserMessageRef.current = question;
    setShowMessages(true);
    setError(null); // Clear previous errors
    setLastFailedMessage(question);
    setLastFollowupAction(question);

    try {
      await sendMessage({
        text: question,
      });
    } catch (err) {
      console.error("[ChatSidebar] Error sending suggested question:", err);

      // Extract meaningful error message
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to send message. Please try again.";

      setError(errorMessage);
      setLastFailedMessage(question); // Save for retry
      setInput(question); // Show in input for manual retry
    }
  };

  // Handle ESC key to close (only when unpinned)
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isPinned) {
        closeSidebar();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, isPinned, closeSidebar]);

  // Let FocusScope record the opener before moving focus. Re-enter the dialog
  // when a pinned panel becomes modal, or when its input finishes loading.
  const wasPinned = useRef(false);
  useEffect(() => {
    const becameModal = wasPinned.current && !isPinned;
    wasPinned.current = isPinned;
    if (
      !isOpen ||
      (!becameModal && document.activeElement !== sidebarRef.current)
    )
      return;
    const input = textareaRef.current;
    if (input && !input.disabled) input.focus({ preventScroll: true });
    else sidebarRef.current?.focus({ preventScroll: true });
  }, [isOpen, isHydratingThread, isPinned]);

  // Auto-resize textarea based on content (safe implementation)
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Reset height to auto to get accurate scrollHeight
    textarea.style.height = "auto";
    // Set height to content or max 200px
    const newHeight = Math.min(textarea.scrollHeight, 200);
    textarea.style.height = `${newHeight}px`;
  }, [input]);

  // Auto-scroll to latest message during streaming.
  // Preserve manual reading position unless the user just sent a message or the
  // assistant is actively streaming a reply.
  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const container = messagesContainerRef.current;
    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : behavior,
    });
  }, []);

  useEffect(() => {
    pendingAutoScrollRef.current = false;
  }, [threadId]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (messages.length === 0) {
      pendingAutoScrollRef.current = false;
      return;
    }
    if (!container) return;

    const isNearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight <
      100;
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.role === "user" || isLoading) {
      pendingAutoScrollRef.current = true;
    }
    // A fast response can finish before the scheduled scroll runs. Keep the
    // follow request across effect cleanup until it has actually been applied.
    const shouldForceFollow = pendingAutoScrollRef.current;

    if (!shouldForceFollow && !isNearBottom) {
      return;
    }

    const timeoutId = setTimeout(() => {
      scrollToBottom(shouldForceFollow ? "auto" : "smooth");
      pendingAutoScrollRef.current = false;
    }, 100);
    return () => clearTimeout(timeoutId);
  }, [isLoading, messages, scrollToBottom, threadId]);

  // Handle resize drag
  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newWidth = document.documentElement.clientWidth - e.clientX;
      setWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    document.body.style.cursor = "ew-resize";
    document.body.style.userSelect = "none";
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("blur", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("blur", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing, setWidth]);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const hydrateHistory = async () => {
      if (skipHydrationRef.current) {
        skipHydrationRef.current = false;
        setIsHydratingThread(false);
        return;
      }

      if (!threadId) {
        setIsHydratingThread(false);
        return;
      }

      setIsHydratingThread(true);

      try {
        const response = await fetch(
          `/api/chat?chatId=${encodeURIComponent(threadId)}`,
          {
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error(`Failed to load chat history (${response.status})`);
        }

        const data: { messages?: UIMessage[] } = await response.json();
        if (!isMounted) {
          return;
        }

        const history = data.messages ?? [];

        setMessages(history);
        setShowMessages(history.length > 0);
        setSuggestions(null);
      } catch (error) {
        if ((error as Error).name === "AbortError") {
          return;
        }
        console.error("[ChatSidebar] Failed to load chat history:", error);
      } finally {
        if (isMounted) {
          setIsHydratingThread(false);
        }
      }
    };

    hydrateHistory();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [threadId, setMessages]);

  useEffect(() => {
    if (messages.length > 0) {
      setShowMessages(true);
    }
  }, [messages.length]); // Re-run when message count changes

  // Request suggestions only for the visible, completed turn. Abort on thread
  // changes, navigation or dismissal instead of leaving stale requests running.
  const last = messages.at(-1);
  const previous = messages.at(-2);
  const answer =
    !isLoading && last?.role === "assistant" ? getMessageText(last) : "";
  const question = previous?.role === "user" ? getMessageText(previous) : "";
  // Keep the completed turn across dismissal and subsequent page navigation.
  const suggestionKey =
    answer && question ? JSON.stringify([threadId, last?.id]) : null;
  const currentFollowups =
    suggestions?.key === suggestionKey ? suggestions.items : [];
  useEffect(() => {
    if (
      !isOpen ||
      isHydratingThread ||
      !suggestionKey ||
      suggestions?.key === suggestionKey
    )
      return;
    const key = suggestionKey;
    const controller = new AbortController();
    async function suggest() {
      try {
        const response = await fetch("/api/suggest-followups", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            messages: [
              { role: "user", content: question },
              { role: "assistant", content: answer },
            ],
            context: {
              currentPath: pathname,
              lastAction: lastFollowupAction ?? undefined,
            },
          }),
        });
        if (!response.ok) return;
        const data = await response.json();
        if (
          !controller.signal.aborted &&
          Array.isArray(data.suggested_followups)
        ) {
          setSuggestions({ key, items: data.suggested_followups });
        }
      } catch {
        if (!controller.signal.aborted)
          console.warn("[ChatSidebar] Suggestions unavailable");
      }
    }
    void suggest();
    return () => controller.abort();
  }, [
    answer,
    question,
    suggestionKey,
    suggestions?.key,
    isOpen,
    isHydratingThread,
    pathname,
    lastFollowupAction,
  ]);

  // Memoize processed messages with pre-extracted text content
  // This ensures each message maintains its own stable content during streaming
  // and prevents the bug where previous messages get overwritten by new streaming content
  const processedMessages = useMemo(
    () =>
      messages.map((msg) => ({
        message: msg,
        textContent: getMessageText(msg),
      })),
    [messages],
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop - only show when unpinned */}
          {!isPinned && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-surf-0/60 backdrop-blur-sm z-50"
              onClick={closeSidebar}
            />
          )}

          <FocusScope
            asChild
            trapped={!isPinned}
            loop={!isPinned}
            onMountAutoFocus={(event) => {
              event.preventDefault();
              if (textareaRef.current?.disabled) sidebarRef.current?.focus();
              else textareaRef.current?.focus({ preventScroll: true });
            }}
            onUnmountAutoFocus={() => {
              // FocusScope returns focus to the opener when it still exists.
              // The floating launcher remounts with a new DOM node on close.
              queueMicrotask(() => {
                if (document.activeElement === document.body) {
                  const floating = document.querySelector<HTMLElement>("[data-chat-launcher]");
                  const launcher = floating?.getClientRects().length
                    ? floating
                    : document.querySelector<HTMLElement>("[data-compact-chat-launcher]");
                  launcher?.focus({ preventScroll: true });
                }
              });
            }}
          >
            <motion.div
              ref={sidebarRef}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              style={{ "--chat-width": `${width}px` } as CSSProperties}
              className={cn(
                "fixed top-0 right-0 h-full w-(--chat-width) bg-surf-0 shadow-2xl z-50 flex flex-col",
                isPinned
                  ? "max-w-(--pinned-sidebar-max)"
                  : "max-w-full max-lg:w-full!",
              )}
              role="dialog"
              aria-modal={!isPinned}
              aria-label="Chat with AI Ozzy"
            >
              {/* Resize Handle */}
              <div
                className={`absolute left-0 top-0 bottom-0 hidden lg:block w-1 cursor-ew-resize transition-colors group focus-visible:outline-2 focus-visible:outline-brand-primary ${
                  isPinned ? "bg-brand-primary/50" : "hover:bg-brand-primary/50"
                }`}
                onMouseDown={() => setIsResizing(true)}
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize sidebar"
                tabIndex={0}
                aria-valuemin={MIN_WIDTH}
                aria-valuemax={MAX_WIDTH}
                aria-valuenow={width}
                aria-valuetext={`${width} pixels preferred`}
                onKeyDown={(event) => {
                  const step = event.shiftKey ? 80 : 20;
                  const next = new Map([
                    ["ArrowLeft", width + step],
                    ["ArrowRight", width - step],
                    ["Home", MIN_WIDTH],
                    ["End", MAX_WIDTH],
                  ]).get(event.key);
                  if (next === undefined) return;
                  event.preventDefault();
                  setWidth(next);
                }}
              >
                <div
                  className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity ${
                    isPinned
                      ? "opacity-100"
                      : "opacity-0 group-hover:opacity-100"
                  }`}
                >
                  <GripVertical
                    aria-hidden="true"
                    className="w-4 h-4 text-brand-primary"
                  />
                </div>
              </div>

              {/* Header */}
              {/* Same 72px bar + 2px rule as AppHeader so the two lines meet. */}
              <div className="flex h-[calc(4.5rem+2px)] items-center justify-between px-4 border-b-2 border-border-line bg-surf-0">
                <div className="flex items-center gap-2">
                  <AnimatedBlobContainer placement="title" />
                  <span className="font-semibold text-text-1">AI Ozzy</span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      skipHydrationRef.current = true;
                      newChat();
                      resetConversationState();
                    }}
                    className="h-11 w-11 p-2"
                    title="New Chat"
                    aria-label="Start new chat"
                    disabled={isHydratingThread}
                  >
                    <MessageSquarePlus aria-hidden="true" className="w-4 h-4" />
                  </Button>
                  {showMessages && messages.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        skipHydrationRef.current = true;
                        clearConversation();
                        resetConversationState();
                      }}
                      className="h-11 w-11 p-2"
                      title="Clear Conversation"
                      aria-label="Clear conversation"
                      disabled={isHydratingThread}
                    >
                      <Trash2 aria-hidden="true" className="w-4 h-4" />
                    </Button>
                  )}
                  <div className="relative hidden lg:block">
                    <div
                      className={cn(
                        "relative",
                        shouldShowPinHint &&
                          "pin-highlight inline-flex rounded-none",
                      )}
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handlePinToggle}
                        className="h-11 w-11 p-2"
                        title={isPinned ? "Unpin sidebar" : "Pin sidebar"}
                        aria-label={isPinned ? "Unpin sidebar" : "Pin sidebar"}
                        aria-pressed={isPinned}
                        aria-describedby={
                          shouldShowPinHint ? "pin-sidebar-hint" : undefined
                        }
                      >
                        {isPinned ? (
                          <PinOff aria-hidden="true" className="w-4 h-4" />
                        ) : (
                          <Pin aria-hidden="true" className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                    {shouldShowPinHint && (
                      <div
                        id="pin-sidebar-hint"
                        role="status"
                        className="pin-tooltip absolute right-0 top-14 w-64 rounded-2xl border border-brand-primary/40 bg-surf-2 p-4 text-left shadow-xl"
                      >
                        <p className="text-sm font-semibold text-text-1">
                          Pin Ozzy to stay in view
                        </p>
                        <p className="mt-1 text-xs text-text-2">
                          Keep the Projects page scrollable while Ozzy follows
                          along.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={handlePinToggle}
                            className="bg-synth-volt px-3 py-1 font-mono text-xs font-bold text-synth-volt-fg"
                          >
                            Pin now
                          </button>
                          <button
                            type="button"
                            onClick={dismissPinHint}
                            className="rounded-none border border-border-line px-3 py-1 text-xs font-medium text-text-2 hover:border-brand-primary hover:text-brand-primary"
                          >
                            Got it
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                  {!isPinned && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={closeSidebar}
                      className="h-11 w-11 p-2"
                      aria-label="Close sidebar"
                    >
                      <X aria-hidden="true" className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="px-4 pt-4">
                  <Alert variant="destructive" className="mb-2">
                    <AlertCircle aria-hidden="true" className="h-4 w-4" />
                    <AlertDescription className="flex items-center justify-between gap-2">
                      <span className="flex-1">{error}</span>
                      <div className="flex items-center gap-1">
                        {lastFailedMessage && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleRetry}
                            className="h-7 px-2 text-xs"
                            disabled={isHydratingThread}
                          >
                            Retry
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label="Dismiss error"
                          onClick={() => setError(null)}
                          className="h-7 w-7 p-0"
                        >
                          <X aria-hidden="true" className="h-4 w-4" />
                        </Button>
                      </div>
                    </AlertDescription>
                  </Alert>
                </div>
              )}

              {/* Content */}
              <div
                ref={messagesContainerRef}
                className="flex-1 overflow-y-auto scrollbar-vertical-gradient chat-scroll-smooth"
              >
                {isHydratingThread ? (
                  <div className="px-4 py-10 flex flex-col items-center gap-3 text-text-2">
                    <Loader2
                      aria-hidden="true"
                      className="h-6 w-6 animate-spin"
                    />
                    <p className="text-sm">Loading conversation…</p>
                  </div>
                ) : showMessages ? (
                  <div className="px-4 py-4 space-y-4">
                    {processedMessages.map((item, index) => {
                      const isLastAssistantMessage =
                        item.message.role === "assistant" &&
                        index === messages.length - 1;
                      const hideEmptyAssistant =
                        item.message.role === "assistant" &&
                        !hasVisibleAssistantContent(item.message);

                      if (hideEmptyAssistant) {
                        return null;
                      }

                      return (
                        <ChatMessage
                          key={item.message.id}
                          message={item.message}
                          textContent={item.textContent}
                          isLastAssistantMessage={isLastAssistantMessage}
                          isLoading={isLoading}
                          currentFollowups={currentFollowups}
                          onSuggestedQuestion={handleSuggestedQuestion}
                          closeSidebar={closeSidebar}
                        />
                      );
                    })}
                    {isLoading &&
                      !hasVisibleAssistantContent(
                        messages[messages.length - 1],
                      ) && (
                        <div className="flex gap-3 justify-start">
                          <div className="shrink-0">
                            <div className="w-8 h-8 rounded-full bg-brand-primary/20 flex items-center justify-center">
                              <AnimatedBlobContainer placement="thinking" />
                            </div>
                          </div>
                          <div className="bg-surf-1 border border-border-line rounded-lg px-3 py-2">
                            <div className="flex gap-1">
                              <span className="w-2 h-2 rounded-full bg-text-3 motion-safe:animate-bounce" />
                              <span className="w-2 h-2 rounded-full bg-text-3 motion-safe:animate-bounce animate-delay-200" />
                              <span className="w-2 h-2 rounded-full bg-text-3 motion-safe:animate-bounce animate-delay-400" />
                            </div>
                          </div>
                        </div>
                      )}
                    <div ref={messagesEndRef} />
                  </div>
                ) : (
                  <>
                    {/* Welcome Message */}
                    <ChatSidebarWelcome />

                    {/* Quick Actions */}
                    <ChatSidebarQuickActions />

                    {/* Suggested Questions */}
                    <div className="px-4 py-3 space-y-3">
                      <p className="text-sm text-text-2">Or ask me:</p>
                      <div className="space-y-2">
                        {suggestedQuestions.map((question, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() => handleSuggestedQuestion(question)}
                            className="w-full text-left px-3 py-1.5 rounded-none bg-surf-1 border border-border-line text-sm text-text-2 hover:border-brand-primary/50 hover:text-text-1 transition-all"
                            disabled={isHydratingThread}
                          >
                            {question}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Input Form */}
              <div className="border-t border-border-line p-4 bg-surf-0">
                <form
                  id="chat-sidebar-form"
                  onSubmit={handleSubmit}
                  className="space-y-2"
                >
                  <label htmlFor="chat-sidebar-input" className="sr-only">
                    Message Ozzy AI Assistant
                  </label>
                  <div className="flex gap-2 items-end">
                    <textarea
                      ref={textareaRef}
                      id="chat-sidebar-input"
                      name="message"
                      value={input}
                      aria-label="Message Ozzy AI Assistant"
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        // Submit on Enter, new line on Shift+Enter
                        if (
                          e.key === "Enter" &&
                          !e.shiftKey &&
                          !e.nativeEvent.isComposing
                        ) {
                          e.preventDefault();
                          handleSubmit(
                            e as unknown as FormEvent<HTMLFormElement>,
                          );
                        }
                      }}
                      placeholder={
                        isHydratingThread
                          ? "Loading previous messages..."
                          : "Ask anything about me..."
                      }
                      className="flex-1 px-3 py-2 rounded-lg bg-surf-1 border border-border-line text-text-1 placeholder:text-text-3 focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm resize-none overflow-y-auto min-h-9 max-h-[200px] scrollbar-vertical-gradient"
                      disabled={isLoading || isHydratingThread}
                      rows={1}
                      maxLength={MAX_INPUT_LENGTH}
                    />
                    <Button
                      type="submit"
                      disabled={isHydratingThread || isLoading || !input.trim()}
                      aria-label="Send message"
                      className="h-auto px-3 py-2"
                    >
                      <Send aria-hidden="true" className="w-4 h-4" />
                    </Button>
                  </div>
                  {/* Character counter */}
                  {input.length > MAX_INPUT_LENGTH * 0.8 && (
                    <div className="flex justify-end">
                      <span
                        className={`text-xs ${
                          input.length >= MAX_INPUT_LENGTH
                            ? "text-destructive"
                            : "text-text-3"
                        }`}
                      >
                        {input.length} / {MAX_INPUT_LENGTH}
                      </span>
                    </div>
                  )}
                </form>

                {/* AI Disclaimer */}
                <div className="pt-3 px-2 text-center">
                  <p className="text-xs text-text-3">
                    Ozzy is an AI assistant and can make mistakes. Please verify
                    important information.
                  </p>
                </div>
              </div>
            </motion.div>
          </FocusScope>
        </>
      )}
    </AnimatePresence>
  );
}
