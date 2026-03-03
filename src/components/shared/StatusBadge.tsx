import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StatusVariant = "success" | "warning" | "destructive" | "default" | "secondary" | "info";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const statusMap: Record<string, { label: string; variant: StatusVariant }> = {
  LIVE: { label: "Live", variant: "success" },
  APPROVED: { label: "Approved", variant: "success" },
  COMPLETED: { label: "Completed", variant: "success" },
  PASSED: { label: "Passed", variant: "success" },
  ACTIVE: { label: "Active", variant: "success" },
  FUNDED: { label: "Funded", variant: "success" },
  PENDING: { label: "Pending", variant: "warning" },
  IN_REVIEW: { label: "In Review", variant: "warning" },
  PROCESSING: { label: "Processing", variant: "warning" },
  SUBMITTED: { label: "Submitted", variant: "warning" },
  NOT_STARTED: { label: "Not Started", variant: "secondary" },
  DRAFT: { label: "Draft", variant: "secondary" },
  REJECTED: { label: "Rejected", variant: "destructive" },
  FAILED: { label: "Failed", variant: "destructive" },
  CANCELLED: { label: "Cancelled", variant: "destructive" },
  SUSPENDED: { label: "Suspended", variant: "destructive" },
  CLOSED: { label: "Closed", variant: "default" },
  REFUNDED: { label: "Refunded", variant: "info" },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusMap[status] || { label: status, variant: "default" as StatusVariant };
  return (
    <Badge variant={config.variant} className={cn(className)}>
      {config.label}
    </Badge>
  );
}
