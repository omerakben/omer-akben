"use client";

import { AppFooter } from "@/components/app-footer";
import { AppHeader } from "@/components/app-header";
import { ChatSidebar } from "@/components/chat/chat-sidebar";
import { ErrorBoundary } from "@/components/error-boundary";
import { GlobalChatButton } from "@/components/global-chat-button";
import { ScrollToTop } from "@/components/scroll-to-top";
import { SkipToContent } from "@/components/skip-to-content";
import { BrightnessProvider } from "@/lib/brightness-context";
import {
  ChatSidebarProvider,
  useChatSidebar,
} from "@/lib/chat-sidebar-context";
import { Analytics } from "@vercel/analytics/next";
import type { CSSProperties, ReactNode } from "react";
import { Toaster } from "sonner";

function LayoutContainer({ children }: { children: ReactNode }) {
  const { isPinned, width } = useChatSidebar();

  // The provider restores the pin after hydration. Follow each drag in the
  // same render as the panel so the page edge stays against the divider.
  return (
    <div
      className="app-shell-container @container/shell"
      style={
        { "--sidebar-width": isPinned ? `${width}px` : "0px" } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SkipToContent />
      <ErrorBoundary>
        <BrightnessProvider>
          <ChatSidebarProvider>
            <LayoutContainer>
              <AppHeader />
              <main id="main-content" className="min-h-screen">
                {children}
              </main>
              <AppFooter />
              <ScrollToTop />
            </LayoutContainer>
            <ChatSidebar />
            <GlobalChatButton />
            <Toaster richColors position="top-center" />
            <Analytics />
          </ChatSidebarProvider>
        </BrightnessProvider>
      </ErrorBoundary>
    </>
  );
}
