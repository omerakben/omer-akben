import { recipientKey } from "@/lib/request-quota";
import { collectContact } from "@/lib/tools/implementations/collect-contact";
import { downloadResume } from "@/lib/tools/implementations/download-resume";
import { extractPageSummary } from "@/lib/tools/implementations/extract-page-summary";
import { getContact } from "@/lib/tools/implementations/get-contact";
import { listProjects } from "@/lib/tools/implementations/list-projects";
import { navigatePage } from "@/lib/tools/implementations/navigate-page";
import { openProject } from "@/lib/tools/implementations/open-project";
import { profilePerformance } from "@/lib/tools/implementations/profile-performance";
import { searchProjectsSemantic } from "@/lib/tools/implementations/search-projects-semantic";
import { triggerWorkflow } from "@/lib/tools/implementations/trigger-workflow";
import {
  collectContactInputSchema,
  createErrorResponse,
  extractPageSummaryInputSchema,
  listProjectsInputSchema,
  navigatePageInputSchema,
  openProjectInputSchema,
  profilePerformanceInputSchema,
  scrollToSectionInputSchema,
  searchProjectsSemanticSchema,
  triggerWorkflowInputSchema,
} from "@/lib/tools/zod-schemas";
import { createTool } from "@mastra/core/tools";
import type { ToolExecutionOptions } from "ai";
import { z } from "zod";

const DEFAULT_RESUME_FORMAT = "resume" as const;
const emptyToolOptions: ToolExecutionOptions<Record<string, unknown>> = {
  toolCallId: "in-process",
  messages: [],
  context: {},
};

async function runInProcess(
  execute: ((input: never, options: typeof emptyToolOptions) => unknown) | undefined,
  input: unknown
): Promise<unknown> {
  if (!execute) {
    throw new Error("Tool is missing execute()");
  }
  return execute(input as never, emptyToolOptions);
}

export const provideNavigationLinksTool = createTool({
  id: "provide_navigation_links",
  description:
    "ALWAYS provide clickable navigation buttons when mentioning portfolio pages (/projects, /skills, /journey), specific projects, or external resources (GitHub, LinkedIn). Call this tool EVERY TIME you reference navigable content - it enhances UX with interactive buttons instead of plain text links. Use descriptive labels like 'Projects Page', 'Skills Page', never raw route names like 'projects' or 'skills'.",
  inputSchema: z.object({
    links: z.array(
      z.object({
        label: z.string(),
        href: z.string(),
        type: z.enum(["internal", "external"]),
      })
    ),
  }),
  execute: async (inputData) => {
    return {
      success: true,
      data: { links: inputData.links },
    };
  },
});

export const navigatePageTool = createTool({
  id: "navigate_page",
  description: "Navigate to a specific page on omerakben.com.",
  inputSchema: navigatePageInputSchema,
  execute: async (inputData) => runInProcess(navigatePage.execute, inputData),
});

export const scrollToSectionTool = createTool({
  id: "scroll_to_section",
  description:
    "Scroll to a specific section on the current page using CSS selector or ARIA label.",
  inputSchema: scrollToSectionInputSchema,
  execute: async (inputData) => {
    return {
      success: true,
      data: {
        selector: inputData.selector,
        behavior: inputData.behavior,
        message: `Scrolling to ${inputData.selector}`,
      },
    };
  },
});

export const extractPageSummaryTool = createTool({
  id: "extract_page_summary",
  description: "Extract and summarize the current page content.",
  inputSchema: extractPageSummaryInputSchema,
  execute: async (inputData) =>
    runInProcess(extractPageSummary.execute, inputData),
});

export const triggerWorkflowTool = createTool({
  id: "trigger_workflow",
  description:
    "Trigger a backend workflow for CRM updates, email notifications, or analytics events.",
  inputSchema: triggerWorkflowInputSchema,
  execute: async (inputData) => runInProcess(triggerWorkflow.execute, inputData),
});

export const profilePerformanceTool = createTool({
  id: "profile_performance",
  description:
    "Profile page performance with Chrome DevTools metrics (development only).",
  inputSchema: profilePerformanceInputSchema,
  execute: async (inputData) =>
    runInProcess(profilePerformance.execute, inputData),
});

export const downloadResumeTool = createTool({
  id: "download_resume",
  description: "Provide the professional résumé PDF link directly to the visitor.",
  inputSchema: z.object({
    format: z.literal(DEFAULT_RESUME_FORMAT).default(DEFAULT_RESUME_FORMAT),
  }),
  execute: async (inputData) =>
    runInProcess(downloadResume.execute, {
      format: inputData.format ?? DEFAULT_RESUME_FORMAT,
    }),
});

export const listProjectsTool = createTool({
  id: "list_projects",
  description: "List portfolio projects with optional category or featured filters.",
  inputSchema: listProjectsInputSchema,
  execute: async (inputData) => runInProcess(listProjects.execute, inputData),
});

export const searchProjectsSemanticTool = createTool({
  id: "search_projects_semantic",
  description:
    "Search portfolio projects using natural language semantic search. Use this when the user asks vague questions like 'projects with machine learning' or 'what have you built with real-time features'.",
  inputSchema: searchProjectsSemanticSchema,
  execute: async (inputData) =>
    runInProcess(searchProjectsSemantic.execute, inputData),
});

export const openProjectTool = createTool({
  id: "open_project",
  description: "Open a specific project page by slug.",
  inputSchema: openProjectInputSchema,
  execute: async (inputData) => runInProcess(openProject.execute, inputData),
});

export const getContactTool = createTool({
  id: "get_contact",
  description: "Share Omer's public contact information without collecting visitor data.",
  execute: async () => runInProcess(getContact.execute, {}),
});

export const collectContactTool = createTool({
  id: "collect_contact",
  description: "Email a meeting link only after explicit consent and a visitor-supplied address. Only data.emailSent=true confirms sending.",
  inputSchema: collectContactInputSchema.extend({
    consent: z.literal(true).describe("Visitor explicitly requested or accepted email delivery"),
  }),
  execute: async ({ consent, ...input }, { requestContext }) => {
    if (process.env.ENABLE_CONTACT_COLLECTION !== "true" || !collectContact.execute) {
      return createErrorResponse("Email delivery is unavailable. Please use /contact.");
    }
    if (!consent || requestContext.get("contactRecipient") !== recipientKey(input.email)) {
      return createErrorResponse("Please confirm delivery and include one email address in your reply.");
    }
    return collectContact.execute(input, {
      ...emptyToolOptions,
      context: { contactIpKey: requestContext.get("contactIpKey") },
    });
  },
});
