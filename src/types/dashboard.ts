export type KpiTrendDirection = "up" | "down" | "neutral";

export interface DashboardKpi {
  id: string;
  label: string;
  value: string;
  change: string;
  changeLabel: string;
  trend: KpiTrendDirection;
  icon: "users" | "check-circle" | "wallet" | "clock";
}

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
  target: number;
}

export interface LeadConversionPoint {
  month: string;
  leads: number;
  converted: number;
  rate: number;
}

export interface PipelineStageSummary {
  stage: string;
  deals: number;
  value: number;
  share: number;
  color: string;
}

export type ActivityCategory = "Call" | "Meeting" | "Email" | "Deal" | "Task";
export type ActivityBadgeStatus = "Completed" | "Scheduled" | "In Progress" | "Pending";

export interface RecentActivityItem {
  id: string;
  subject: string;
  account: string;
  contact: string;
  type: ActivityCategory;
  owner: string;
  ownerInitials: string;
  status: ActivityBadgeStatus;
  timestamp: string;
}

export type FollowUpPriority = "High" | "Medium" | "Low";

export interface UpcomingFollowUp {
  id: string;
  title: string;
  company: string;
  contact: string;
  dueLabel: string;
  channel: "Call" | "Email" | "Meeting";
  priority: FollowUpPriority;
  completed: boolean;
}

export interface TopPerformer {
  id: string;
  name: string;
  role: string;
  initials: string;
  dealsClosed: number;
  revenue: number;
  quota: number;
  attainment: number;
}

export interface AiBusinessInsight {
  id: string;
  title: string;
  description: string;
  impact: string;
  tag: "Opportunity" | "Risk" | "Efficiency";
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
}

export interface GlobalSearchItem {
  id: string;
  title: string;
  subtitle: string;
  category: "Lead" | "Customer" | "Deal" | "Page";
  href: string;
}
