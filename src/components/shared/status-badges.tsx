import { Badge } from "@/components/ui/badge";

export function LeadStatusBadge({ status }: { status: string }) {
  const variant =
    status === "Converted" || status === "Qualified"
      ? "success"
      : status === "Proposal" || status === "Contacted"
      ? "info"
      : status === "Unqualified"
      ? "danger"
      : "secondary";
  return <Badge variant={variant}>{status}</Badge>;
}

export function PriorityBadge({ priority }: { priority: string }) {
  const variant =
    priority === "Urgent" || priority === "Critical"
      ? "danger"
      : priority === "High"
      ? "warning"
      : priority === "Medium"
      ? "info"
      : "secondary";
  return <Badge variant={variant}>{priority}</Badge>;
}

export function OpportunityStatusBadge({ status }: { status: string }) {
  const variant =
    status === "Won" ? "success" : status === "Lost" ? "danger" : "warning";
  return <Badge variant={variant}>{status}</Badge>;
}

export function ActivityStatusBadge({ status }: { status: string }) {
  const variant =
    status === "Completed"
      ? "success"
      : status === "In Progress"
      ? "info"
      : status === "Cancelled"
      ? "danger"
      : "warning";
  return <Badge variant={variant}>{status}</Badge>;
}

export function TicketStatusBadge({ status }: { status: string }) {
  const variant =
    status === "Resolved" || status === "Closed"
      ? "success"
      : status === "In Progress"
      ? "info"
      : "warning";
  return <Badge variant={variant}>{status}</Badge>;
}

export function CampaignStatusBadge({ status }: { status: string }) {
  const variant =
    status === "Active"
      ? "success"
      : status === "Completed"
      ? "info"
      : status === "Paused"
      ? "warning"
      : "secondary";
  return <Badge variant={variant}>{status}</Badge>;
}
