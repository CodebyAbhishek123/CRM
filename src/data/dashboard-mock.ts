import type {
  AiBusinessInsight,
  AppNotification,
  DashboardKpi,
  GlobalSearchItem,
  LeadConversionPoint,
  MonthlyRevenuePoint,
  PipelineStageSummary,
  RecentActivityItem,
  TopPerformer,
  UpcomingFollowUp,
} from "@/types/dashboard";

/**
 * Illustrative portfolio mock data for the NEXORA CRM dashboard.
 * Kept strictly separated from UI components so it can later be replaced
 * by Supabase PostgreSQL queries without modifying view structure.
 */

export const DASHBOARD_KPIS: DashboardKpi[] = [
  {
    id: "total-leads",
    label: "Total Leads",
    value: "1,284",
    change: "+14.2%",
    changeLabel: "vs last month",
    trend: "up",
    icon: "users",
  },
  {
    id: "converted-leads",
    label: "Converted Leads",
    value: "342",
    change: "+9.8%",
    changeLabel: "26.6% conv. rate",
    trend: "up",
    icon: "check-circle",
  },
  {
    id: "pipeline-value",
    label: "Pipeline Value",
    value: "₹84.6L",
    change: "+18.5%",
    changeLabel: "42 active deals",
    trend: "up",
    icon: "wallet",
  },
  {
    id: "pending-followups",
    label: "Pending Follow-ups",
    value: "18",
    change: "-6.4%",
    changeLabel: "6 due today",
    trend: "down",
    icon: "clock",
  },
];

export const MONTHLY_REVENUE_12M: MonthlyRevenuePoint[] = [
  { month: "Jan", revenue: 1850000, target: 1700000 },
  { month: "Feb", revenue: 2120000, target: 1950000 },
  { month: "Mar", revenue: 2480000, target: 2300000 },
  { month: "Apr", revenue: 2290000, target: 2400000 },
  { month: "May", revenue: 2760000, target: 2550000 },
  { month: "Jun", revenue: 2940000, target: 2750000 },
  { month: "Jul", revenue: 2680000, target: 2800000 },
  { month: "Aug", revenue: 3150000, target: 2950000 },
  { month: "Sep", revenue: 3420000, target: 3200000 },
  { month: "Oct", revenue: 3680000, target: 3400000 },
  { month: "Nov", revenue: 3910000, target: 3650000 },
  { month: "Dec", revenue: 4320000, target: 4000000 },
];

export const LEAD_CONVERSION_DATA: LeadConversionPoint[] = [
  { month: "Jul", leads: 185, converted: 44, rate: 23.8 },
  { month: "Aug", leads: 204, converted: 52, rate: 25.5 },
  { month: "Sep", leads: 218, converted: 58, rate: 26.6 },
  { month: "Oct", leads: 236, converted: 61, rate: 25.8 },
  { month: "Nov", leads: 212, converted: 60, rate: 28.3 },
  { month: "Dec", leads: 229, converted: 67, rate: 29.3 },
];

export const PIPELINE_STAGES: PipelineStageSummary[] = [
  { stage: "Discovery", deals: 14, value: 1940000, share: 23, color: "#94a3b8" },
  { stage: "Qualification", deals: 11, value: 2180000, share: 26, color: "#60a5fa" },
  { stage: "Proposal Sent", deals: 9, value: 2360000, share: 28, color: "#2563eb" },
  { stage: "Negotiation", deals: 5, value: 1420000, share: 17, color: "#1d4ed8" },
  { stage: "Closed Won", deals: 3, value: 560000, share: 6, color: "#059669" },
];

export const RECENT_ACTIVITIES: RecentActivityItem[] = [
  {
    id: "act-1",
    subject: "Quarterly pricing review call",
    account: "Aether Dynamics Pvt Ltd",
    contact: "Rohan Mehta",
    type: "Call",
    owner: "Priya Deshmukh",
    ownerInitials: "PD",
    status: "Completed",
    timestamp: "18 min ago",
  },
  {
    id: "act-2",
    subject: "Sent revised enterprise proposal",
    account: "Vanguard FinServe Ltd",
    contact: "Ananya Rao",
    type: "Email",
    owner: "Arjun Kulkarni",
    ownerInitials: "AK",
    status: "Completed",
    timestamp: "1 hr ago",
  },
  {
    id: "act-3",
    subject: "Product architecture demo",
    account: "Meridian Logistics Group",
    contact: "Vikram Singhania",
    type: "Meeting",
    owner: "Sneha Iyer",
    ownerInitials: "SI",
    status: "Scheduled",
    timestamp: "Today, 3:30 PM",
  },
  {
    id: "act-4",
    subject: "Moved deal to Negotiation stage",
    account: "Crestline Retail Corp",
    contact: "Karan Patel",
    type: "Deal",
    owner: "Priya Deshmukh",
    ownerInitials: "PD",
    status: "In Progress",
    timestamp: "Today, 11:15 AM",
  },
  {
    id: "act-5",
    subject: "Contract redline follow-up",
    account: "Solstice Healthcare Systems",
    contact: "Priya Nair",
    type: "Task",
    owner: "Rahul Verma",
    ownerInitials: "RV",
    status: "Pending",
    timestamp: "Yesterday",
  },
  {
    id: "act-6",
    subject: "Security compliance briefing",
    account: "Northstar Capital",
    contact: "Meera Joshi",
    type: "Meeting",
    owner: "Arjun Kulkarni",
    ownerInitials: "AK",
    status: "Completed",
    timestamp: "Yesterday",
  },
];

export const UPCOMING_FOLLOWUPS: UpcomingFollowUp[] = [
  {
    id: "fu-1",
    title: "Confirm annual license discount",
    company: "Vanguard FinServe Ltd",
    contact: "Ananya Rao",
    dueLabel: "Today, 2:00 PM",
    channel: "Call",
    priority: "High",
    completed: false,
  },
  {
    id: "fu-2",
    title: "Share SSO integration checklist",
    company: "Aether Dynamics Pvt Ltd",
    contact: "Rohan Mehta",
    dueLabel: "Today, 4:30 PM",
    channel: "Email",
    priority: "High",
    completed: false,
  },
  {
    id: "fu-3",
    title: "Executive alignment walkthrough",
    company: "Meridian Logistics Group",
    contact: "Vikram Singhania",
    dueLabel: "Tomorrow, 11:00 AM",
    channel: "Meeting",
    priority: "Medium",
    completed: false,
  },
  {
    id: "fu-4",
    title: "Check pilot adoption feedback",
    company: "Solstice Healthcare Systems",
    contact: "Priya Nair",
    dueLabel: "Tomorrow, 3:15 PM",
    channel: "Call",
    priority: "Medium",
    completed: false,
  },
  {
    id: "fu-5",
    title: "Send renewal invoice draft",
    company: "Crestline Retail Corp",
    contact: "Karan Patel",
    dueLabel: "Dec 26, 10:00 AM",
    channel: "Email",
    priority: "Low",
    completed: false,
  },
];

export const TOP_PERFORMERS: TopPerformer[] = [
  {
    id: "rep-1",
    name: "Priya Deshmukh",
    role: "Senior Account Executive",
    initials: "PD",
    dealsClosed: 14,
    revenue: 1640000,
    quota: 1500000,
    attainment: 109,
  },
  {
    id: "rep-2",
    name: "Arjun Kulkarni",
    role: "Enterprise Sales Lead",
    initials: "AK",
    dealsClosed: 11,
    revenue: 1380000,
    quota: 1400000,
    attainment: 99,
  },
  {
    id: "rep-3",
    name: "Sneha Iyer",
    role: "Account Executive",
    initials: "SI",
    dealsClosed: 9,
    revenue: 980000,
    quota: 1100000,
    attainment: 89,
  },
  {
    id: "rep-4",
    name: "Rahul Verma",
    role: "Inside Sales Specialist",
    initials: "RV",
    dealsClosed: 7,
    revenue: 720000,
    quota: 900000,
    attainment: 80,
  },
];

export const AI_BUSINESS_INSIGHTS: AiBusinessInsight[] = [
  {
    id: "ins-1",
    title: "High-intent deals ready to close",
    description:
      "3 deals in Negotiation totaling ₹14.2L have stayed under 10 days with recent executive engagement.",
    impact: "+₹14.2L potential",
    tag: "Opportunity",
  },
  {
    id: "ins-2",
    title: "Follow-up delay risk detected",
    description:
      "5 qualified inbound leads have not received a second touchpoint in over 48 hours.",
    impact: "2.4x drop-off risk",
    tag: "Risk",
  },
  {
    id: "ins-3",
    title: "Best outreach window: Tue–Thu morning",
    description:
      "Illustrative trend shows 28% higher callback rates between 10:00 AM and 12:00 PM IST.",
    impact: "+28% connect rate",
    tag: "Efficiency",
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "n-1",
    title: "High-priority follow-up due",
    description: "Vanguard FinServe Ltd — call scheduled for 2:00 PM today.",
    time: "10m ago",
    read: false,
  },
  {
    id: "n-2",
    title: "Lead converted to opportunity",
    description: "Aether Dynamics Pvt Ltd moved to Proposal Sent (₹18.5L).",
    time: "1h ago",
    read: false,
  },
  {
    id: "n-3",
    title: "Weekly pipeline digest ready",
    description: "Active pipeline grew 18.5% compared to last month.",
    time: "3h ago",
    read: true,
  },
];

export const GLOBAL_SEARCH_INDEX: GlobalSearchItem[] = [
  { id: "s-1", title: "Dashboard", subtitle: "Workspace overview & KPIs", category: "Page", href: "/" },
  { id: "s-2", title: "Lead Management", subtitle: "View and qualify incoming leads", category: "Page", href: "/leads" },
  { id: "s-3", title: "Customers", subtitle: "Companies and contact accounts", category: "Page", href: "/customers" },
  { id: "s-4", title: "Sales Pipeline", subtitle: "Deal stages and forecasting", category: "Page", href: "/pipeline" },
  { id: "s-5", title: "Aether Dynamics Pvt Ltd", subtitle: "Enterprise Suite · ₹18.5L", category: "Deal", href: "/pipeline" },
  { id: "s-6", title: "Vanguard FinServe Ltd", subtitle: "Ananya Rao · CIO", category: "Customer", href: "/customers" },
  { id: "s-7", title: "Meridian Logistics Group", subtitle: "Vikram Singhania · Qualified Lead", category: "Lead", href: "/leads" },
  { id: "s-8", title: "Solstice Healthcare Systems", subtitle: "Priya Nair · Support Migration", category: "Lead", href: "/leads" },
  { id: "s-9", title: "Reports & Analytics", subtitle: "Revenue & conversion reports", category: "Page", href: "/reports" },
  { id: "s-10", title: "AI Insights", subtitle: "Smart pipeline recommendations", category: "Page", href: "/ai-insights" },
];
