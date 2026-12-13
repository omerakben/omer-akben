import { RESUME } from "@/lib/constants";
import { streamChatWithOpenAIFallback } from "@/lib/chat/openai-fallback-stream";
import { forwardAgentStreamWithTextGuard } from "@/lib/chat/stream-text-guard";
import type { AgentExecutionContext } from "@/lib/mastra/agents/base-agent";
import { logError } from "@/lib/log";
import { coordinatorAgent } from "@/lib/mastra/agents/coordinator";
import { buildOzzyInstructions } from "@/lib/mastra/agents/ozzy-agent";
import { isPersistentThreadId } from "@/lib/mastra/memory/thread-id";
import { RedisMemoryManager } from "@/lib/memory/redis-memory";
import { formatElonAcademicProofLine } from "@/lib/proof";
import { requestIpKey } from "@/lib/request-quota";
import { toAISdkStream } from "@mastra/ai-sdk";
import type { SystemMessage } from "@mastra/core/llm";
import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  type UIMessage,
  type UIMessageStreamWriter,
} from "ai";
import { z } from "zod";

export const maxDuration = 30;

// Only the server can add instructions, assistant replies and tool results.
// Accept both the sidebar's UI message parts and legacy text clients.
const textParts = z
  .array(
    z.object({
      type: z.literal("text"),
      text: z.string().max(2000),
    })
  )
  .max(32);

const requestSchema = z.object({
  chatId: z.string().optional(),
  message: z.object({
    id: z.string().min(1).max(128),
    role: z.literal("user"),
    parts: textParts.optional(),
    content: z.union([z.string(), textParts]).optional(),
  }),
});

const memoryManager = new RedisMemoryManager();

function ensureJsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "private, no-store",
    },
  });
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const chatId = url.searchParams.get("chatId");

  if (!chatId) {
    return ensureJsonResponse({ error: "chatId is required" }, 400);
  }

  if (!isPersistentThreadId(chatId))
    return ensureJsonResponse({ messages: [] });

  try {
    const messages = await memoryManager.loadSTM(chatId);
    return ensureJsonResponse({ messages });
  } catch (error) {
    logError("chat:GET", error);
    return ensureJsonResponse({ error: "Failed to load history" }, 500);
  }
}

export async function POST(req: Request) {
  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return ensureJsonResponse({ error: "Invalid JSON payload" }, 400);
  }

  const parsed = requestSchema.safeParse(payload);
  if (!parsed.success) {
    return ensureJsonResponse({ error: "A user message is required" }, 400);
  }

  const { chatId, message } = parsed.data;
  const content = message.parts?.length ? message.parts : message.content;
  const query = (
    typeof content === "string"
      ? content
      : (content?.map((part) => part.text).join("") ?? "")
  ).trim();
  if (!query || query.length > 2000) {
    return ensureJsonResponse(
      { error: "Send between 1 and 2000 characters" },
      400
    );
  }

  try {
    const { threadId, history } = await loadConversation(chatId);
    const userMessage: UIMessage = {
      id: message.id,
      role: "user",
      parts: [{ type: "text", text: query }],
    };
    const messages = [...history, userMessage];
    const context = {
      query,
      threadId,
      history: messages,
      contactIpKey: requestIpKey(req.headers),
    };
    const persistMessages = async (finalMessages: UIMessage[]) => {
      if (!threadId) return;
      const lastMessage = finalMessages[finalMessages.length - 1];
      if (lastMessage) {
        injectNavigationLinksIfNeeded(lastMessage);
      }

      // Keep the transcript for reloads, but embed each exchange only once.
      const exchange =
        lastMessage?.role === "assistant"
          ? [userMessage, lastMessage]
          : [userMessage];
      await Promise.all([
        memoryManager.saveSTM(threadId, finalMessages),
        memoryManager.saveLTM(threadId, exchange),
      ]);
    };

    try {
      const stream = await coordinatorAgent.route(context);

      if (!stream) {
        throw new Error("Coordinator unavailable");
      }

      // Convert Mastra stream to AI SDK compatible format
      const aiSdkStream = toAISdkStream(stream, {
        from: "agent",
        version: "v7",
        sendStart: true,
        sendFinish: true,
      });

      // Create UI message stream that pipes from Mastra stream.
      // If the agent finishes with only tool parts, inject grounded text
      // so the widget never mounts an empty assistant bubble.
      const uiStream = createUIMessageStream({
        execute: async ({ writer }: { writer: UIMessageStreamWriter }) => {
          await forwardAgentStreamWithTextGuard({
            writer,
            stream: aiSdkStream as unknown as ReadableStream<unknown>,
            query,
          });
        },
        originalMessages: messages,
        onFinish: async ({ messages: finalMessages }) => {
          // Use final messages only if they're actually populated (not empty array)
          // Empty arrays from workflow finish chunks should fall back to original messages
          const effectiveMessages =
            finalMessages && finalMessages.length > 0
              ? finalMessages
              : messages;

          try {
            await persistMessages(effectiveMessages);
          } catch (error) {
            logError("chat:onFinish", error);
          }
        },
      });

      // Return streaming response
      return createUIMessageStreamResponse({ stream: uiStream });
    } catch (mastraError) {
      logError("chat:POST:mastra", mastraError);

      const fallbackSystem = await buildFallbackSystemPrompt(context);

      return streamChatWithOpenAIFallback({
        messages,
        system: fallbackSystem,
        onFinish: async (finalMessages) => {
          try {
            await persistMessages(finalMessages);
          } catch (error) {
            logError("chat:onFinish", error);
          }
        },
      });
    }
  } catch (error) {
    logError("chat:POST", error);
    return ensureJsonResponse({ error: "Failed to process chat request" }, 500);
  }
}

async function loadConversation(chatId?: string) {
  if (isPersistentThreadId(chatId)) {
    try {
      return { threadId: chatId, history: await memoryManager.loadSTM(chatId) };
    } catch {
      // Don't overwrite an existing transcript we couldn't read.
      console.warn(
        "[Chat] History unavailable, continuing without persistence"
      );
    }
  }
  return { threadId: null, history: [] };
}

async function buildFallbackSystemPrompt(
  context: AgentExecutionContext
): Promise<string> {
  try {
    const instructions = await buildOzzyInstructions(context);
    const content = extractSystemPromptText(instructions);
    if (content.trim()) {
      return content;
    }
  } catch (error) {
    logError("chat:fallbackInstructions", error);
  }

  return [
    "You are Ozzy, Omer Akben's portfolio assistant.",
    "Answer helpfully using only known facts about Omer.",
    "Do not invent personal details.",
    `Public Elon proof: ${formatElonAcademicProofLine()}.`,
    "Never cite 202, 204, 88%, 94%, or 72.2M.",
    "Keep engineer-first positioning. Do not mention salary.",
  ].join(" ");
}

function extractSystemPromptText(instructions: SystemMessage): string {
  if (typeof instructions === "string") {
    return instructions;
  }

  if (Array.isArray(instructions)) {
    return instructions
      .map((part) => extractSystemPromptText(part))
      .filter((part) => part.trim().length > 0)
      .join("\n");
  }

  return extractContentText(instructions.content);
}

function extractContentText(content: unknown): string {
  if (typeof content === "string") {
    return content;
  }

  if (!Array.isArray(content)) {
    return "";
  }

  return content
    .map((part) => {
      if (typeof part === "string") {
        return part;
      }
      if (
        part &&
        typeof part === "object" &&
        "text" in part &&
        typeof (part as { text?: unknown }).text === "string"
      ) {
        return (part as { text: string }).text;
      }
      return "";
    })
    .filter((part) => part.trim().length > 0)
    .join("\n");
}

/**
 * Detects if the response text mentions navigable content that should include navigation links
 */
function shouldProvideNavigationLinks(text: string): boolean {
  const navigationKeywords = [
    /\bproject/i,
    /\bskills?\b/i,
    /\bportfolio\b/i,
    /\bjourney\b/i,
    /\bexperience\b/i,
    /\bwork\b/i,
    /\bcareer\b/i,
    /\bcontact/i,
    /\bresume\b/i,
    /\bCV\b/,
    /\bcertificate/i,
    /\bexplore/i,
    /\bcheck out\b/i,
    /\btake a look\b/i,
    /\bview\b/i,
    /\bsee\b/i,
  ];

  return navigationKeywords.some((pattern) => pattern.test(text));
}

/**
 * Generates navigation links based on the response content
 */
function generateNavigationLinks(text: string): Array<{
  label: string;
  href: string;
  type: "internal" | "external";
  icon?: string;
}> {
  const links: Array<{
    label: string;
    href: string;
    type: "internal" | "external";
    icon?: string;
  }> = [];

  // Detect project mentions
  if (/\bprojects?\b/i.test(text)) {
    links.push({
      label: "View Projects",
      href: "/projects",
      type: "internal",
      icon: "briefcase",
    });
  }

  // Detect skills mentions
  if (/\bskills?\b/i.test(text)) {
    links.push({
      label: "View Skills",
      href: "/skills",
      type: "internal",
      icon: "zap",
    });
  }

  // Detect journey/experience mentions
  if (/\b(journey|career|experience)\b/i.test(text)) {
    links.push({
      label: "Career Journey",
      href: "/journey",
      type: "internal",
      icon: "arrow-right",
    });
  }

  // Detect contact mentions
  if (/\bcontact\b/i.test(text)) {
    links.push({
      label: "Contact Me",
      href: "/contact",
      type: "internal",
      icon: "mail",
    });
  }

  // Detect resume mentions
  if (/\b(resume|cv)\b/i.test(text)) {
    links.push({
      label: "Download Resume",
      href: RESUME.path,
      type: "internal",
      icon: "file-text",
    });
  }

  // Remove duplicates by href
  const uniqueLinks = links.filter(
    (link, index, self) => index === self.findIndex((l) => l.href === link.href)
  );

  return uniqueLinks;
}

/**
 * Injects navigation link tool call into assistant message if appropriate
 */
function injectNavigationLinksIfNeeded(message: UIMessage): void {
  try {
    if (message.role !== "assistant" || !message.parts) {
      return;
    }

    // Check if AI already provided navigation links (via tool call or text)
    const hasNavigationLinks = message.parts.some((part) => {
      if (!("type" in part) || typeof part.type !== "string") {
        return false;
      }

      // Check for direct tool-specific type
      if (part.type === "tool-provide_navigation_links") {
        return true;
      }

      // Check for tool-call with navigation tool name (AI-generated)
      if (part.type === "tool-call" && "toolName" in part) {
        const toolName = (part as { toolName?: string }).toolName;
        return toolName === "provide_navigation_links";
      }

      // Check for dynamic-tool or tool-result with navigation tool name
      if (
        (part.type === "dynamic-tool" || part.type === "tool-result") &&
        "toolName" in part
      ) {
        const toolName = (part as { toolName?: string }).toolName;
        return toolName === "provide_navigation_links";
      }

      return false;
    });

    if (hasNavigationLinks) {
      return; // Already has navigation links, don't inject
    }

    // Extract text content
    const textContent = message.parts
      .filter((part) => "type" in part && part.type === "text")
      .map((part) => ("text" in part ? part.text : ""))
      .join("");

    // Check if text already contains explicit navigation link references
    const hasTextNavigationLinks =
      /\b(Skills Page|Projects Page|Career Journey|Contact Me|Download Resume)\b/i.test(
        textContent
      );

    if (hasTextNavigationLinks) {
      return; // Text already has navigation references, don't inject
    }

    // Check if should provide navigation links
    if (!shouldProvideNavigationLinks(textContent)) {
      return;
    }

    // Generate navigation links
    const links = generateNavigationLinks(textContent);

    if (links.length === 0) {
      return;
    }

    // Inject tool result part
    const toolCallId = `nav-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
    message.parts.push({
      type: "dynamic-tool",
      toolName: "provide_navigation_links",
      toolCallId,
      state: "output-available",
      input: {},
      output: {
        success: true,
        data: { links },
      },
    } as MessagePart);
  } catch (error) {
    // Log error but don't break the chat flow
    console.error("[injectNavigationLinksIfNeeded] Error:", error);
  }
}

type MessagePart = NonNullable<UIMessage["parts"]>[number];
