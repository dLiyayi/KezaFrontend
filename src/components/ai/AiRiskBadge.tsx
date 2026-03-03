import { cn } from "@/lib/utils";
import { Shield } from "lucide-react";

interface AiRiskBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export function AiRiskBadge({ score, size = "md", showLabel = true }: AiRiskBadgeProps) {
  const getRiskConfig = (score: number) => {
    if (score <= 3) return { label: "Low Risk", color: "bg-green-100 text-green-800 border-green-200" };
    if (score <= 6) return { label: "Medium Risk", color: "bg-yellow-100 text-yellow-800 border-yellow-200" };
    return { label: "High Risk", color: "bg-red-100 text-red-800 border-red-200" };
  };

  const config = getRiskConfig(score);
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5 gap-1",
    md: "text-sm px-3 py-1 gap-1.5",
    lg: "text-base px-4 py-2 gap-2",
  };
  const iconSizes = { sm: "h-3 w-3", md: "h-4 w-4", lg: "h-5 w-5" };

  return (
    <div className={cn("inline-flex items-center rounded-full border font-semibold", config.color, sizeClasses[size])}>
      <Shield className={iconSizes[size]} />
      <span>{score}/10</span>
      {showLabel && <span className="font-normal">&bull; {config.label}</span>}
    </div>
  );
}
