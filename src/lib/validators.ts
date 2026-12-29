import { z } from "zod";

export const leadSchema = z.object({
  title: z.string().min(2, "Lead title is required"),
  contact_name: z.string().min(2, "Contact name is required"),
  company_name: z.string().optional().nullable(),
  email: z.string().email("Invalid email").or(z.literal("")).optional().nullable(),
  phone: z.string().optional().nullable(),
  source: z.string().min(1, "Source is required"),
  product_category: z.string().min(1, "Product category is required"),
  status: z.enum(["New", "Contacted", "Qualified", "Proposal", "Unqualified", "Converted"]),
  priority: z.enum(["Low", "Medium", "High", "Urgent"]),
  estimated_value: z.coerce.number().min(0, "Value must be >= 0"),
  assigned_to: z.string().optional().nullable(),
  company_id: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const companySchema = z.object({
  name: z.string().min(2, "Company name is required"),
  industry: z.string().optional().nullable(),
  website: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().email("Invalid email").or(z.literal("")).optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  country: z.string().optional().nullable(),
  annual_revenue: z.coerce.number().min(0).optional().nullable(),
  employee_count: z.coerce.number().int().min(0).optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const contactSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email").or(z.literal("")).optional().nullable(),
  phone: z.string().optional().nullable(),
  job_title: z.string().optional().nullable(),
  company_id: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const opportunitySchema = z.object({
  name: z.string().min(2, "Opportunity name is required"),
  company_id: z.string().optional().nullable(),
  contact_id: z.string().optional().nullable(),
  stage: z.enum([
    "Discovery",
    "Qualification",
    "Proposal",
    "Negotiation",
    "Closed Won",
    "Closed Lost",
  ]),
  status: z.enum(["Pending", "Won", "Lost"]),
  deal_value: z.coerce.number().min(0, "Deal value must be >= 0"),
  probability: z.coerce.number().int().min(0).max(100),
  expected_close_date: z.string().optional().nullable(),
  owner_id: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const activitySchema = z.object({
  type: z.enum(["Call", "Meeting", "Visit", "Email", "Task"]),
  subject: z.string().min(2, "Subject is required"),
  description: z.string().optional().nullable(),
  status: z.enum(["Scheduled", "In Progress", "Completed", "Cancelled"]),
  priority: z.enum(["Low", "Medium", "High"]),
  due_at: z.string().min(1, "Due date is required"),
  company_id: z.string().optional().nullable(),
  contact_id: z.string().optional().nullable(),
  assigned_to: z.string().optional().nullable(),
});

export const ticketSchema = z.object({
  subject: z.string().min(2, "Subject is required"),
  description: z.string().optional().nullable(),
  status: z.enum(["Open", "In Progress", "Resolved", "Closed"]),
  priority: z.enum(["Low", "Medium", "High", "Critical"]),
  category: z.string().optional().nullable(),
  company_id: z.string().optional().nullable(),
  assigned_to: z.string().optional().nullable(),
});

export const campaignSchema = z.object({
  name: z.string().min(2, "Campaign name is required"),
  channel: z.enum(["Email", "LinkedIn", "Webinar", "Paid Search", "Event", "Outbound"]),
  segment: z.string().min(2, "Segment is required"),
  status: z.enum(["Draft", "Active", "Paused", "Completed"]),
  budget: z.coerce.number().min(0),
  spent: z.coerce.number().min(0),
  audience_count: z.coerce.number().int().min(0),
  leads_generated: z.coerce.number().int().min(0),
  conversions: z.coerce.number().int().min(0),
  start_date: z.string().optional().nullable(),
  end_date: z.string().optional().nullable(),
});

export type LeadFormValues = z.infer<typeof leadSchema>;
export type CompanyFormValues = z.infer<typeof companySchema>;
export type ContactFormValues = z.infer<typeof contactSchema>;
export type OpportunityFormValues = z.infer<typeof opportunitySchema>;
export type ActivityFormValues = z.infer<typeof activitySchema>;
export type TicketFormValues = z.infer<typeof ticketSchema>;
export type CampaignFormValues = z.infer<typeof campaignSchema>;
