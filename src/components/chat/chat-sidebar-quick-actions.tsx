"use client";

import { EmailActionButton } from "@/components/actions/EmailActionButton";
import { ResumeDownloadButton } from "@/components/actions/ResumeDownloadButton";
import { Button } from "@/components/ui/button";
import { useChatSidebar } from "@/lib/chat-sidebar-context";
import { useRouter } from "next/navigation";

const quickActions = [
  { label: "View Projects", href: "/projects" },
  { label: "See Skills", href: "/skills" },
  { label: "Recruiter brief", href: "/recruiter" },
] as const;

export function ChatSidebarQuickActions() {
  const router = useRouter();
  const { closeSidebar } = useChatSidebar();

  return (
    <div className="flex flex-wrap gap-x-2 px-4" role="group" aria-label="Portfolio links">
      {quickActions.map(({ label, href }) => (
        <Button
          key={href}
          variant="ghost"
          className="min-h-11 px-2 text-text-1"
          onClick={() => {
            closeSidebar();
            router.push(href);
          }}
        >
          {label}
        </Button>
      ))}
      <ResumeDownloadButton variant="ghost" className="min-h-11 px-2 text-text-1" />
      <EmailActionButton variant="ghost" className="min-h-11 px-2 text-text-1" />
    </div>
  );
}
