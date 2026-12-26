"use client";

import { ShaderBlob } from "@/components/shader-blob";
import { ShaderBlobFallback } from "@/components/shader-blob-fallback";
import { cn } from "@/lib/utils";

const sizes = {
  core: "size-[72px]",
  home: "size-full",
  launcher: "size-[27px] md:size-9",
  title: "size-5",
  thinking: "size-4",
  reply: "size-4",
};

type OrbProps =
  | { placement: "core"; onClick: () => void }
  | { placement: "home" | "title"; still?: boolean }
  | { placement: Exclude<keyof typeof sizes, "core" | "home" | "title"> };

export function AnimatedBlobContainer(props: OrbProps) {
  const { placement } = props;
  const mark = (
    <span
      aria-hidden="true"
      data-eclipse={placement}
      className={cn("relative block shrink-0 rounded-full", sizes[placement])}
    >
      {!("still" in props && props.still) && (
        <ShaderBlob interactive={placement === "core"} />
      )}
      <ShaderBlobFallback />
    </span>
  );

  if (props.placement !== "core") return mark;

  return (
    <button
      type="button"
      onClick={props.onClick}
      className="block cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
    >
      <span className="sr-only">Open Ozzy AI Assistant</span>
      {mark}
    </button>
  );
}
