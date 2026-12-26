"use client";

import { AnimatedBlobContainer } from "@/components/animated-blob-container";
import { BrightnessControl } from "@/components/brightness-control";
import { EclipseSlider } from "@/components/eclipse-slider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useChatSidebar } from "@/lib/chat-sidebar-context";
import { LOGO_SIZE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  Briefcase,
  Compass,
  Download,
  FileUser,
  GraduationCap,
  Menu,
  MessageCircle,
  MessageSquare,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const routes = [
  { href: "/journey", label: "Journey", icon: Compass },
  { href: "/projects", label: "Projects", icon: Briefcase },
  { href: "/skills", label: "Skills", icon: Zap },
  { href: "/credentials", label: "Credentials", icon: GraduationCap },
  { href: "/recruiter", label: "Recruiters", icon: FileUser },
  { href: "/contact", label: "Contact", icon: MessageSquare },
] as const;

export function AppHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const orbClass = cn(
    "flex shrink-0 items-center justify-center transition-opacity hover:opacity-90 @max-[40rem]/shell:mr-1 @max-[40rem]/shell:size-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary",
    LOGO_SIZE.className
  );
  const [open, setOpen] = useState(false);
  const { isOpen, isPinned, openSidebar } = useChatSidebar();
  const chatOverlay = isOpen && !isPinned;
  const menuTrigger = useRef<HTMLButtonElement>(null);

  // The sheet is portalled outside the header and survives its trigger hiding.
  useEffect(() => {
    const trigger = menuTrigger.current;
    if (!open || !trigger) return;
    // A pinned chat becomes a full-screen dialog on a narrow viewport.
    if (chatOverlay) {
      setOpen(false);
      return;
    }
    if (!window.ResizeObserver) return;
    const observer = new ResizeObserver(() => {
      if (!trigger.getClientRects().length) setOpen(false);
    });
    observer.observe(trigger);
    return () => observer.disconnect();
  }, [open, chatOverlay]);

  return (
    <header className="sticky top-0 z-50 border-b-2 border-border-line bg-surf-0/95 backdrop-blur-lg">
      <div
        className={cn(
          "mx-auto w-full max-w-[84rem] @min-[40rem]/shell:px-6 @5xl/shell:px-8",
          isPinned ? "px-4" : "px-2 @min-[375px]/shell:px-3"
        )}
      >
        <div className="flex h-[4.5rem] items-center gap-1.5 @min-[375px]/shell:gap-2 @min-[40rem]/shell:gap-3">
          {isHome ? (
            <button
              type="button"
              className={cn(orbClass, "cursor-pointer")}
              aria-label="Open AI Ozzy from the logo"
              onClick={openSidebar}
            >
              <AnimatedBlobContainer placement="home" />
            </button>
          ) : (
            <Link href="/" className={orbClass} aria-label="Home">
              <AnimatedBlobContainer placement="home" />
            </Link>
          )}

          <span className="hidden @7xl/shell:inline-block bg-synth-volt px-2 py-0.5 font-mono text-xs font-bold tracking-wider text-synth-volt-fg">
            OMER.AKBEN
          </span>

          {/* Keep one range mounted when the navigation changes layout. */}
          <div
            className={cn(
              "flex min-w-0 flex-1 items-center justify-center @5xl/shell:gap-4",
              !isPinned && "@min-[40rem]/shell:pl-8 @5xl/shell:pl-0"
            )}
          >
            <nav className="hidden flex-1 items-center gap-1 @5xl/shell:flex">
              {routes.map((route, index) => {
                const Icon = route.icon;
                return (
                  <Link
                    key={route.href}
                    href={route.href}
                    aria-current={pathname === route.href ? "page" : undefined}
                    className={cn(
                      "nav-item flex items-center gap-2 px-3 py-2 @max-7xl/shell:px-1 @max-7xl/shell:gap-1 font-mono text-xs font-bold uppercase tracking-wide",
                      pathname === route.href
                        ? "text-brand-primary underline underline-offset-4"
                        : "text-text-2 transition-colors hover:text-text-1",
                      index === 0 && "pl-0 @max-7xl/shell:pl-0"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {route.label}
                  </Link>
                );
              })}
            </nav>

            <div
              className={cn(
                "flex w-full max-w-xs items-center gap-2 @5xl/shell:w-auto @5xl/shell:max-w-none",
                !isPinned && "@5xl/shell:-mr-2 @7xl/shell:-mr-6"
              )}
            >
              <EclipseSlider />

              {!isPinned && (
                <Button
                  size="sm"
                  onClick={openSidebar}
                  className="hidden items-center gap-2 rounded-none border-2 border-border-line bg-synth-volt font-mono text-xs font-bold uppercase text-synth-volt-fg hover:opacity-90 @5xl/shell:flex"
                >
                  <MessageCircle className="h-4 w-4" />
                  {isHome ? "Ask AI Ozzy" : "Open Chat"}
                </Button>
              )}
            </div>
          </div>

          {/* Compact navigation */}
          <div className="flex shrink-0 items-center @min-[40rem]/shell:gap-2 @5xl/shell:hidden">
            {!isPinned && (
              <Button
                variant="ghost"
                size="sm"
                aria-label={isHome ? "Ask AI Ozzy" : "Open chat"}
                data-compact-chat-launcher
                onClick={openSidebar}
                className="h-11 w-11 p-0"
              >
                <MessageCircle aria-hidden="true" className="size-5" />
              </Button>
            )}

            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  ref={menuTrigger}
                  aria-label="Open menu"
                  className="h-11 w-11 p-0"
                >
                  <Menu aria-hidden="true" className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side={isPinned ? "left" : "right"}
                onCloseAutoFocus={(event) => {
                  if (!chatOverlay) return;
                  event.preventDefault();
                  document.getElementById("chat-sidebar-input")?.focus();
                }}
                className={cn(
                  "flex w-[min(100vw,360px)] flex-col gap-4 border-border-line bg-surf-0",
                  isPinned ? "w-80 border-r-2" : "border-l-2"
                )}
              >
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <div className="font-mono text-xs font-bold text-synth-red">
                  {"// NAVIGATE"}
                </div>
                <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-1 py-1">
                  <nav className="flex shrink-0 flex-col border-2 border-border-line">
                    {routes.map((route) => {
                      const Icon = route.icon;
                      return (
                        <Link
                          key={route.href}
                          href={route.href}
                          aria-current={pathname === route.href ? "page" : undefined}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "nav-item flex min-h-12 items-center gap-3 border-b-2 border-border-line px-4 font-mono text-sm font-bold uppercase tracking-wide last:border-b-0",
                            pathname === route.href
                              ? "bg-synth-volt text-synth-volt-fg underline underline-offset-4"
                              : "bg-surf-1 text-text-1 transition-colors hover:bg-surf-2"
                          )}
                        >
                          <Icon aria-hidden="true" className="h-4 w-4" />
                          {route.label}
                        </Link>
                      );
                    })}
                  </nav>

                  <div className="flex shrink-0 flex-col gap-2.5">
                    <Button
                      size="lg"
                      className="h-12 w-full"
                      onClick={() => {
                        setOpen(false);
                        openSidebar();
                      }}
                    >
                      <MessageCircle aria-hidden="true" className="h-4 w-4" />
                      Ask AI Ozzy
                    </Button>
                    <Button
                      asChild
                      size="lg"
                      variant="outline"
                      className="h-12 w-full"
                    >
                      <a
                        href="/assets/Omer_Akben_Resume.pdf"
                        download="Omer_Akben_Resume.pdf"
                      >
                        <Download aria-hidden="true" className="h-4 w-4" />
                        Resume.PDF
                      </a>
                    </Button>
                  </div>
                </div>
                <BrightnessControl />
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
