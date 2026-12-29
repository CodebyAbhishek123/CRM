import type { SupabaseClient } from "@supabase/supabase-js";
import type { Lead, LeadPriority, LeadStatus, Profile } from "@/types/crm";

export interface LeadWritePayload {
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
  notes: string | null;
}

export interface SupabaseResult<T> {
  data: T | null;
  error: string | null;
  isRlsOrAuthError?: boolean;
}

/**
 * Formats Supabase/PostgREST errors into clear user-facing messages,
 * surfacing RLS and authentication guidance without bypassing security.
 */
export function formatSupabaseError(err: {
  message?: string;
  code?: string;
}): { message: string; isRlsOrAuthError: boolean } {
  const msg = err.message ?? "An unexpected Supabase error occurred.";
  const code = err.code ?? "";

  if (
    code === "42501" ||
    code === "PGRST301" ||
    msg.toLowerCase().includes("row-level security") ||
    msg.toLowerCase().includes("permission denied") ||
    msg.toLowerCase().includes("jwt")
  ) {
    return {
      message:
        "Access denied by Supabase Row Level Security (RLS). Please sign in with an authenticated account or verify your policies on public.leads.",
      isRlsOrAuthError: true,
    };
  }

  if (code === "42P01" || msg.toLowerCase().includes("does not exist")) {
    return {
      message:
        "The public.leads table was not found. Run supabase/schema.sql (and optionally supabase/seed.sql) in your Supabase SQL Editor.",
      isRlsOrAuthError: false,
    };
  }

  return { message: msg, isRlsOrAuthError: false };
}

export async function fetchLeads(
  supabase: SupabaseClient
): Promise<SupabaseResult<Lead[]>> {
  const { data, error } = await supabase
    .from("leads")
    .select(
      "id,title,contact_name,company_name,email,phone,source,product_category,status,priority,estimated_value,assigned_to,company_id,notes,created_at,updated_at,assignee:profiles(id,full_name)"
    )
    .order("created_at", { ascending: false });

  if (error) {
    const formatted = formatSupabaseError(error);
    return { data: null, error: formatted.message, isRlsOrAuthError: formatted.isRlsOrAuthError };
  }

  return { data: (data ?? []) as unknown as Lead[], error: null };
}

export async function fetchSalesProfiles(
  supabase: SupabaseClient
): Promise<SupabaseResult<Pick<Profile, "id" | "full_name" | "email" | "role">[]>> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id,full_name,email,role")
    .order("full_name", { ascending: true });

  if (error) {
    const formatted = formatSupabaseError(error);
    return { data: null, error: formatted.message, isRlsOrAuthError: formatted.isRlsOrAuthError };
  }

  return {
    data: (data ?? []) as Pick<Profile, "id" | "full_name" | "email" | "role">[],
    error: null,
  };
}

export async function createLead(
  supabase: SupabaseClient,
  payload: LeadWritePayload
): Promise<SupabaseResult<Lead>> {
  const { data, error } = await supabase
    .from("leads")
    .insert({
      ...payload,
      updated_at: new Date().toISOString(),
    })
    .select(
      "id,title,contact_name,company_name,email,phone,source,product_category,status,priority,estimated_value,assigned_to,company_id,notes,created_at,updated_at,assignee:profiles(id,full_name)"
    )
    .single();

  if (error) {
    const formatted = formatSupabaseError(error);
    return { data: null, error: formatted.message, isRlsOrAuthError: formatted.isRlsOrAuthError };
  }

  return { data: data as unknown as Lead, error: null };
}

export async function updateLead(
  supabase: SupabaseClient,
  id: string,
  payload: LeadWritePayload
): Promise<SupabaseResult<Lead>> {
  const { data, error } = await supabase
    .from("leads")
    .update({
      ...payload,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select(
      "id,title,contact_name,company_name,email,phone,source,product_category,status,priority,estimated_value,assigned_to,company_id,notes,created_at,updated_at,assignee:profiles(id,full_name)"
    )
    .single();

  if (error) {
    const formatted = formatSupabaseError(error);
    return { data: null, error: formatted.message, isRlsOrAuthError: formatted.isRlsOrAuthError };
  }

  return { data: data as unknown as Lead, error: null };
}

export async function deleteLead(
  supabase: SupabaseClient,
  id: string
): Promise<SupabaseResult<null>> {
  const { error } = await supabase.from("leads").delete().eq("id", id);

  if (error) {
    const formatted = formatSupabaseError(error);
    return { data: null, error: formatted.message, isRlsOrAuthError: formatted.isRlsOrAuthError };
  }

  return { data: null, error: null };
}
