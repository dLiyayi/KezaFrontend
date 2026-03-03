"use client";

import { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface AiHelpTooltipProps {
  text: string;
  className?: string;
}

export function AiHelpTooltip({ text, className }: AiHelpTooltipProps) {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className={cn("relative inline-block", className)}>
      <button
        type="button"
        className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-[#2E7D32]/10 text-[#2E7D32] hover:bg-[#2E7D32]/20 transition-colors"
        onClick={() => setOpen(!open)}
        aria-label="AI Help"
      >
        <Sparkles className="h-3 w-3" />
      </button>
      {open && (
        <div className="absolute z-50 bottom-full mb-2 left-1/2 -translate-x-1/2 w-64 rounded-lg border bg-white p-3 shadow-lg">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <Sparkles className="h-4 w-4 text-[#2E7D32] shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                {text}
              </p>
            </div>
            <button
              type="button"
              className="shrink-0 text-gray-400 hover:text-gray-600"
              onClick={(e) => {
                e.stopPropagation();
                setDismissed(true);
              }}
            >
              <X className="h-3 w-3" />
            </button>
          </div>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 rotate-45 h-2 w-2 border-r border-b bg-white" />
        </div>
      )}
    </div>
  );
}
