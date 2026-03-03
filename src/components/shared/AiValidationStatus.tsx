"use client";

import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle, Loader2, Clock } from "lucide-react";

interface AiValidationStatusProps {
  status: "PENDING" | "PROCESSING" | "PASSED" | "FAILED";
  confidence?: number;
  className?: string;
}

const STATUS_CONFIG = {
  PENDING: {
    icon: Clock,
    label: "Pending",
    color: "text-gray-500",
    bg: "bg-gray-50",
  },
  PROCESSING: {
    icon: Loader2,
    label: "Processing",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  PASSED: {
    icon: CheckCircle2,
    label: "Verified",
    color: "text-green-600",
    bg: "bg-green-50",
  },
  FAILED: {
    icon: XCircle,
    label: "Failed",
    color: "text-red-600",
    bg: "bg-red-50",
  },
};

export function AiValidationStatus({
  status,
  confidence,
  className,
}: AiValidationStatusProps) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm",
        config.bg,
        className
      )}
    >
      <Icon
        className={cn(
          "h-4 w-4",
          config.color,
          status === "PROCESSING" && "animate-spin"
        )}
      />
      <span className={cn("font-medium", config.color)}>{config.label}</span>
      {confidence !== undefined && status !== "PENDING" && (
        <span className="text-xs text-muted-foreground">
          ({confidence}% confidence)
        </span>
      )}
    </div>
  );
}
