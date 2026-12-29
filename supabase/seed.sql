-- NEXORA CRM - Realistic Enterprise Demo Data
-- Run AFTER schema.sql in your Supabase SQL Editor

-- Companies
insert into public.companies (id, name, industry, website, phone, email, city, state, country, annual_revenue, employee_count, notes)
values
  ('11111111-1111-1111-1111-111111111101', 'Aether Dynamics Pvt Ltd', 'Manufacturing', 'https://aetherdynamics.in', '+91 22 4091 2200', 'procurement@aetherdynamics.in', 'Mumbai', 'Maharashtra', 'India', 420000000, 650, 'Multi-plant industrial automation client evaluating enterprise CRM + ERP sync.'),
  ('11111111-1111-1111-1111-111111111102', 'Vanguard FinServe Ltd', 'Financial Services', 'https://vanguardfin.co.in', '+91 80 6120 4410', 'it-ops@vanguardfin.co.in', 'Bengaluru', 'Karnataka', 'India', 780000000, 1200, 'Requires strict audit logging and role-based access for 180 relationship managers.'),
  ('11111111-1111-1111-1111-111111111103', 'Meridian Logistics Group', 'Supply Chain & Logistics', 'https://meridianlogistics.in', '+91 11 4521 8890', 'ops@meridianlogistics.in', 'Gurugram', 'Haryana', 'India', 310000000, 480, 'Expanding regional hubs across North and West India.'),
  ('11111111-1111-1111-1111-111111111104', 'Solstice Healthcare Systems', 'Healthcare Tech', 'https://solsticehealth.io', '+91 40 2311 7740', 'vendor@solsticehealth.io', 'Hyderabad', 'Telangana', 'India', 195000000, 310, 'Interested in helpdesk + customer onboarding workflows.'),
  ('11111111-1111-1111-1111-111111111105', 'Crestline Retail Corp', 'Retail & Distribution', 'https://crestlineretail.in', '+91 79 2658 3300', 'digital@crestlineretail.in', 'Ahmedabad', 'Gujarat', 'India', 260000000, 520, 'B2B distributor network with 45 field sales executives.')
on conflict (id) do nothing;

-- Contacts
insert into public.contacts (id, first_name, last_name, email, phone, job_title, company_id, notes, last_contacted_at)
values
  ('22222222-2222-2222-2222-222222222201', 'Rohan', 'Mehta', 'rohan.mehta@aetherdynamics.in', '+91 98201 44120', 'VP of Operations', '11111111-1111-1111-1111-111111111101', 'Primary decision maker for Q1 rollout.', now() - interval '2 days'),
  ('22222222-2222-2222-2222-222222222202', 'Ananya', 'Rao', 'ananya.rao@vanguardfin.co.in', '+91 98450 77312', 'Chief Information Officer', '11111111-1111-1111-1111-111111111102', 'Requested security compliance checklist.', now() - interval '1 day'),
  ('22222222-2222-2222-2222-222222222203', 'Vikram', 'Singhania', 'vikram.s@meridianlogistics.in', '+91 98112 65090', 'Head of Commercial', '11111111-1111-1111-1111-111111111103', 'Prefers weekly executive summary calls.', now() - interval '4 days'),
  ('22222222-2222-2222-2222-222222222204', 'Priya', 'Nair', 'priya.nair@solsticehealth.io', '+91 99490 12883', 'Director of Customer Success', '11111111-1111-1111-1111-111111111104', 'Evaluating SLA tracking in Helpdesk module.', now() - interval '3 days'),
  ('22222222-2222-2222-2222-222222222205', 'Karan', 'Patel', 'karan.patel@crestlineretail.in', '+91 98250 91044', 'National Sales Manager', '11111111-1111-1111-1111-111111111105', 'Needs mobile-friendly field visit logging.', now() - interval '5 days')
on conflict (id) do nothing;

-- Leads
insert into public.leads (id, title, contact_name, company_name, email, phone, source, product_category, status, priority, estimated_value, company_id, notes)
values
  ('33333333-3333-3333-3333-333333333301', 'Aether Plant-Wide CRM Rollout', 'Rohan Mehta', 'Aether Dynamics Pvt Ltd', 'rohan.mehta@aetherdynamics.in', '+91 98201 44120', 'Website', 'Enterprise Suite', 'Qualified', 'High', 1850000, '11111111-1111-1111-1111-111111111101', 'Demo completed; awaiting IT architecture sign-off.'),
  ('33333333-3333-3333-3333-333333333302', 'Vanguard RM Workbench', 'Ananya Rao', 'Vanguard FinServe Ltd', 'ananya.rao@vanguardfin.co.in', '+91 98450 77312', 'LinkedIn', 'CRM Pro', 'Proposal', 'Urgent', 3200000, '11111111-1111-1111-1111-111111111102', 'Proposal sent for 180 seats.'),
  ('33333333-3333-3333-3333-333333333303', 'Meridian Fleet Sales Portal', 'Vikram Singhania', 'Meridian Logistics Group', 'vikram.s@meridianlogistics.in', '+91 98112 65090', 'Referral', 'Cloud ERP', 'Contacted', 'Medium', 1200000, '11111111-1111-1111-1111-111111111103', 'Follow-up scheduled with regional heads.'),
  ('33333333-3333-3333-3333-333333333304', 'Solstice Support Desk Migration', 'Priya Nair', 'Solstice Healthcare Systems', 'priya.nair@solsticehealth.io', '+91 99490 12883', 'Trade Show', 'Support Contract', 'New', 'High', 750000, '11111111-1111-1111-1111-111111111104', 'Met at SaaS India Expo.'),
  ('33333333-3333-3333-3333-333333333305', 'Crestline Distributor Analytics', 'Karan Patel', 'Crestline Retail Corp', 'karan.patel@crestlineretail.in', '+91 98250 91044', 'Cold Call', 'Analytics Add-on', 'New', 'Medium', 540000, '11111111-1111-1111-1111-111111111105', 'Interested in territory performance dashboards.'),
  ('33333333-3333-3333-3333-333333333306', 'Zenith Pharma Field CRM', 'Neha Kapoor', 'Zenith BioLabs', 'neha.k@zenithbiolabs.in', '+91 98100 34512', 'Partner', 'CRM Pro', 'Qualified', 'High', 1450000, null, 'Partner-referred enterprise deal.')
on conflict (id) do nothing;

-- Opportunities
insert into public.opportunities (id, name, company_id, contact_id, lead_id, stage, status, deal_value, probability, expected_close_date, notes)
values
  ('44444444-4444-4444-4444-444444444401', 'Aether Enterprise Suite - 120 Seats', '11111111-1111-1111-1111-111111111101', '22222222-2222-2222-2222-222222222201', '33333333-3333-3333-3333-333333333301', 'Proposal', 'Pending', 1850000, 65, current_date + 18, 'Commercial terms under legal review.'),
  ('44444444-4444-4444-4444-444444444402', 'Vanguard RM Platform Expansion', '11111111-1111-1111-1111-111111111102', '22222222-2222-2222-2222-222222222202', '33333333-3333-3333-3333-333333333302', 'Negotiation', 'Pending', 3200000, 80, current_date + 9, 'Final discount approval pending.'),
  ('44444444-4444-4444-4444-444444444403', 'Meridian Hub Integration', '11111111-1111-1111-1111-111111111103', '22222222-2222-2222-2222-222222222203', '33333333-3333-3333-3333-333333333303', 'Qualification', 'Pending', 1200000, 40, current_date + 32, 'Technical discovery workshop booked.'),
  ('44444444-4444-4444-4444-444444444404', 'Crestline Annual Support Renewal', '11111111-1111-1111-1111-111111111105', '22222222-2222-2222-2222-222222222205', null, 'Closed Won', 'Won', 960000, 100, current_date - 6, 'Signed 2-year renewal agreement.'),
  ('44444444-4444-4444-4444-444444444405', 'Solstice Pilot Program', '11111111-1111-1111-1111-111111111104', '22222222-2222-2222-2222-222222222204', '33333333-3333-3333-3333-333333333304', 'Discovery', 'Pending', 750000, 25, current_date + 45, 'Initial scoping call completed.'),
  ('44444444-4444-4444-4444-444444444406', 'Legacy Migration - Orion Foods', null, null, null, 'Closed Lost', 'Lost', 620000, 0, current_date - 12, 'Customer deferred budget to next fiscal year.')
on conflict (id) do nothing;

-- Activities
insert into public.activities (id, type, subject, description, status, priority, due_at, company_id, contact_id, opportunity_id)
values
  ('55555555-5555-5555-5555-555555555501', 'Call', 'Discovery Call with Ananya Rao', 'Review security & SSO requirements for Vanguard FinServe.', 'Scheduled', 'High', now() + interval '4 hours', '11111111-1111-1111-1111-111111111102', '22222222-2222-2222-2222-222222222202', '44444444-4444-4444-4444-444444444402'),
  ('55555555-5555-5555-5555-555555555502', 'Meeting', 'Executive Demo - Aether Dynamics', 'Walkthrough of OPR Dashboard and custom reports.', 'Completed', 'High', now() - interval '1 day', '11111111-1111-1111-1111-111111111101', '22222222-2222-2222-2222-222222222201', '44444444-4444-4444-4444-444444444401'),
  ('55555555-5555-5555-5555-555555555503', 'Visit', 'On-site Warehouse Audit - Meridian', 'Assess field rep tablet workflow at Gurugram hub.', 'Scheduled', 'Medium', now() + interval '2 days', '11111111-1111-1111-1111-111111111103', '22222222-2222-2222-2222-222222222203', '44444444-4444-4444-4444-444444444403'),
  ('55555555-5555-5555-5555-555555555504', 'Email', 'Send SLA Matrix to Priya Nair', 'Share enterprise response time guarantees.', 'Completed', 'Medium', now() - interval '2 days', '11111111-1111-1111-1111-111111111104', '22222222-2222-2222-2222-222222222204', '44444444-4444-4444-4444-444444444405'),
  ('55555555-5555-5555-5555-555555555505', 'Task', 'Prepare Q4 Renewal Invoice - Crestline', 'Coordinate with finance for annual billing.', 'In Progress', 'Low', now() + interval '1 day', '11111111-1111-1111-1111-111111111105', '22222222-2222-2222-2222-222222222205', '44444444-4444-4444-4444-444444444404')
on conflict (id) do nothing;

-- Helpdesk Tickets
insert into public.tickets (id, ticket_number, subject, description, status, priority, category, company_id, contact_id)
values
  ('66666666-6666-6666-6666-666666666601', 'NX-1041', 'SSO SAML Metadata Refresh', 'Need updated IdP certificate upload for staging.', 'In Progress', 'High', 'Security', '11111111-1111-1111-1111-111111111102', '22222222-2222-2222-2222-222222222202'),
  ('66666666-6666-6666-6666-666666666602', 'NX-1042', 'CSV Lead Import Encoding Issue', 'UTF-8 special characters in regional distributor names.', 'Open', 'Medium', 'Data Import', '11111111-1111-1111-1111-111111111105', '22222222-2222-2222-2222-222222222205'),
  ('66666666-6666-6666-6666-666666666603', 'NX-1043', 'API Webhook Timeout on Order Sync', 'ERP webhook retrying after 5s threshold.', 'Open', 'Critical', 'Integrations', '11111111-1111-1111-1111-111111111101', '22222222-2222-2222-2222-222222222201'),
  ('66666666-6666-6666-6666-666666666604', 'NX-1044', 'Custom Role Permission Request', 'Add read-only auditor role for compliance team.', 'Resolved', 'Low', 'Access', '11111111-1111-1111-1111-111111111104', '22222222-2222-2222-2222-222222222204')
on conflict (id) do nothing;

-- Marketing Campaigns
insert into public.campaigns (id, name, channel, segment, status, budget, spent, audience_count, leads_generated, conversions, start_date, end_date)
values
  ('77777777-7777-7777-7777-777777777701', 'Q4 Enterprise Cloud Migration', 'LinkedIn', 'Manufacturing & Logistics', 'Active', 450000, 290000, 14500, 142, 24, current_date - 30, current_date + 30),
  ('77777777-7777-7777-7777-777777777702', 'BFSI Compliance & CRM Webinar', 'Webinar', 'Financial Services', 'Completed', 220000, 215000, 3200, 88, 19, current_date - 60, current_date - 10),
  ('77777777-7777-7777-7777-777777777703', 'Distributor Field Force Outreach', 'Email', 'Retail & Distribution', 'Active', 120000, 64000, 8400, 65, 11, current_date - 15, current_date + 45),
  ('77777777-7777-7777-7777-777777777704', 'SaaS India Expo Booth', 'Event', 'All Enterprise', 'Draft', 600000, 0, 5000, 0, 0, current_date + 20, current_date + 25)
on conflict (id) do nothing;
