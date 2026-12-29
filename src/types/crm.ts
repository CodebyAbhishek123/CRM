export type UserRole = "admin" | "sales_executive";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  avatar_url: string | null;
  phone: string | null;
  department: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Company {
  id: string;
  name: string;
  industry: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  annual_revenue: number | null;
  employee_count: number | null;
  owner_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  job_title: string | null;
  company_id: string | null;
  owner_id: string | null;
  notes: string | null;
  last_contacted_at: string | null;
  created_at: string;
  updated_at: string;
  company?: { id: string; name: string } | null;
}

export type LeadStatus =
  | "New"
  | "Contacted"
  | "Qualified"
  | "Proposal"
  | "Unqualified"
  | "Converted";

export type LeadPriority = "Low" | "Medium" | "High" | "Urgent";

export interface Lead {
  id: string;
  title: string;
  contact_name: string;
  company_name: string | null;
  email: string | null;
  phone: string | null;
  source: string;
  product_category: string;
  status: LeadStatus;
  priority: LeadPriority;
  estimated_value: number;
  assigned_to: string | null;
  company_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  assignee?: { id: string; full_name: string } | null;
}

export type OpportunityStage =
  | "Discovery"
  | "Qualification"
  | "Proposal"
  | "Negotiation"
  | "Closed Won"
  | "Closed Lost";

export type OpportunityStatus = "Pending" | "Won" | "Lost";

export interface Opportunity {
  id: string;
  name: string;
  company_id: string | null;
  contact_id: string | null;
  lead_id: string | null;
  stage: OpportunityStage;
  status: OpportunityStatus;
  deal_value: number;
  probability: number;
  expected_close_date: string | null;
  owner_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  company?: { id: string; name: string } | null;
  contact?: { id: string; first_name: string; last_name: string } | null;
  owner?: { id: string; full_name: string } | null;
}

export type ActivityType = "Call" | "Meeting" | "Visit" | "Email" | "Task";
export type ActivityStatus = "Scheduled" | "In Progress" | "Completed" | "Cancelled";

export interface Activity {
  id: string;
  type: ActivityType;
  subject: string;
  description: string | null;
  status: ActivityStatus;
  priority: "Low" | "Medium" | "High";
  due_at: string;
  completed_at: string | null;
  company_id: string | null;
  contact_id: string | null;
  lead_id: string | null;
  opportunity_id: string | null;
  assigned_to: string | null;
  created_at: string;
  company?: { id: string; name: string } | null;
  contact?: { id: string; first_name: string; last_name: string } | null;
  assignee?: { id: string; full_name: string } | null;
}

export type TicketStatus = "Open" | "In Progress" | "Resolved" | "Closed";
export type TicketPriority = "Low" | "Medium" | "High" | "Critical";

export interface Ticket {
  id: string;
  ticket_number: string;
  subject: string;
  description: string | null;
  status: TicketStatus;
  priority: TicketPriority;
  category: string | null;
  company_id: string | null;
  contact_id: string | null;
  assigned_to: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
  company?: { id: string; name: string } | null;
  assignee?: { id: string; full_name: string } | null;
}

export type CampaignChannel =
  | "Email"
  | "LinkedIn"
  | "Webinar"
  | "Paid Search"
  | "Event"
  | "Outbound";

export type CampaignStatus = "Draft" | "Active" | "Paused" | "Completed";

export interface Campaign {
  id: string;
  name: string;
  channel: CampaignChannel;
  segment: string;
  status: CampaignStatus;
  budget: number;
  spent: number;
  audience_count: number;
  leads_generated: number;
  conversions: number;
  start_date: string | null;
  end_date: string | null;
  owner_id: string | null;
  created_at: string;
}

export interface AppSettings {
  id: number;
  company_name: string;
  currency: string;
  fiscal_year_start: string;
  default_lead_status: string;
  auto_assign_leads: boolean;
  updated_at: string;
}
