import {
  BarChart3,
  BellRing,
  Building2,
  GitBranch,
  LayoutDashboard,
  PhoneCall,
  Settings,
  Sparkles,
  Trophy,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const SIDEBAR_NAV_GROUPS: NavGroup[] = [
  {
    title: "WORKSPACE",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutDashboard },
      { label: "Lead Management", href: "/leads", icon: Users, badge: "24" },
      { label: "Customers", href: "/customers", icon: Building2 },
      { label: "Sales Pipeline", href: "/pipeline", icon: GitBranch },
    ],
  },
  {
    title: "ACTIVITY MANAGEMENT",
    items: [
      { label: "Follow-ups & Reminders", href: "/follow-ups", icon: BellRing, badge: "6" },
      { label: "Calls & Activities", href: "/activities", icon: PhoneCall },
    ],
  },
  {
    title: "INTELLIGENCE",
    items: [
      { label: "Reports & Analytics", href: "/reports", icon: BarChart3 },
      { label: "Team Performance", href: "/team-performance", icon: Trophy },
      { label: "AI Insights", href: "/ai-insights", icon: Sparkles },
    ],
  },
  {
    title: "CONFIGURATION",
    items: [
      { label: "Team Members", href: "/team", icon: UserCog },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export const ROUTE_BREADCRUMBS: Record<string, { section: string; page: string }> = {
  "/": { section: "Workspace", page: "Dashboard" },
  "/leads": { section: "Workspace", page: "Lead Management" },
  "/customers": { section: "Workspace", page: "Customers" },
  "/pipeline": { section: "Workspace", page: "Sales Pipeline" },
  "/follow-ups": { section: "Activity Management", page: "Follow-ups & Reminders" },
  "/activities": { section: "Activity Management", page: "Calls & Activities" },
  "/reports": { section: "Intelligence", page: "Reports & Analytics" },
  "/team-performance": { section: "Intelligence", page: "Team Performance" },
  "/ai-insights": { section: "Intelligence", page: "AI Insights" },
  "/team": { section: "Configuration", page: "Team Members" },
  "/settings": { section: "Configuration", page: "Settings" },
};
