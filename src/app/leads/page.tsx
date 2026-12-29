"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  createLead,
  deleteLead,
  fetchLeads,
  fetchSalesProfiles,
  updateLead,
  type LeadWritePayload,
} from "@/lib/supabase/leads";
import { leadSchema, type LeadFormValues } from "@/lib/validators";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Lead, Profile } from "@/types/crm";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PaginationControls,
  SupabaseSetupCard,
} from "@/components/shared/states";
import { LeadStatusBadge, PriorityBadge } from "@/components/shared/status-badges";

const PAGE_SIZE = 8;
const SOURCES = ["Website", "Referral", "Cold Call", "LinkedIn", "Trade Show", "Partner"];
const CATEGORIES = ["Enterprise Suite", "Cloud ERP", "CRM Pro", "Analytics Add-on", "Support Contract"];
const STATUSES = ["New", "Contacted", "Qualified", "Proposal", "Unqualified", "Converted"];
const PRIORITIES = ["Low", "Medium", "High", "Urgent"];

interface FeedbackBanner {
  type: "success" | "error";
  message: string;
}

function LeadsContent() {
  const configured = isSupabaseConfigured();
  const { user, loading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [leads, setLeads] = React.useState<Lead[]>([]);
  const [profiles, setProfiles] = React.useState<
    Pick<Profile, "id" | "full_name" | "email" | "role">[]
  >([]);
  const [loading, setLoading] = React.useState(configured);
  const [error, setError] = React.useState<string | null>(null);
  const [isRlsError, setIsRlsError] = React.useState(false);

  const [search, setSearch] = React.useState(initialQuery);
  const [statusFilter, setStatusFilter] = React.useState("All");
  const [sourceFilter, setSourceFilter] = React.useState("All");
  const [priorityFilter, setPriorityFilter] = React.useState("All");
  const [page, setPage] = React.useState(1);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Lead | null>(null);
  const [savingError, setSavingError] = React.useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = React.useState<Lead | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);

  const [feedback, setFeedback] = React.useState<FeedbackBanner | null>(null);

  const showFeedback = React.useCallback((type: "success" | "error", message: string) => {
    setFeedback({ type, message });
  }, []);

  React.useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 4500);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema) as never,
    defaultValues: {
      source: "Website",
      product_category: "Enterprise Suite",
      status: "New",
      priority: "Medium",
      estimated_value: 0,
    },
  });

  const loadData = React.useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setIsRlsError(false);

    const [leadsRes, profRes] = await Promise.all([
      fetchLeads(supabase),
      fetchSalesProfiles(supabase),
    ]);

    if (leadsRes.error) {
      setError(leadsRes.error);
      setIsRlsError(Boolean(leadsRes.isRlsOrAuthError));
      setLeads([]);
    } else {
      setLeads(leadsRes.data ?? []);
    }

    if (!profRes.error && profRes.data) {
      setProfiles(profRes.data);
    }

    setLoading(false);
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData, user?.id]);

  const filtered = React.useMemo(() => {
    return leads.filter((lead) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        lead.title.toLowerCase().includes(q) ||
        lead.contact_name.toLowerCase().includes(q) ||
        (lead.company_name ?? "").toLowerCase().includes(q) ||
        (lead.email ?? "").toLowerCase().includes(q) ||
        (lead.phone ?? "").toLowerCase().includes(q);
      const matchesStatus = statusFilter === "All" || lead.status === statusFilter;
      const matchesSource = sourceFilter === "All" || lead.source === sourceFilter;
      const matchesPriority = priorityFilter === "All" || lead.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesSource && matchesPriority;
    });
  }, [leads, search, statusFilter, sourceFilter, priorityFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const hasActiveFilters =
    search.trim() !== "" ||
    statusFilter !== "All" ||
    sourceFilter !== "All" ||
    priorityFilter !== "All";

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setSourceFilter("All");
    setPriorityFilter("All");
    setPage(1);
  };

  const openCreate = () => {
    setEditing(null);
    setSavingError(null);
    reset({
      title: "",
      contact_name: "",
      company_name: "",
      email: "",
      phone: "",
      source: "Website",
      product_category: "Enterprise Suite",
      status: "New",
      priority: "Medium",
      estimated_value: 0,
      assigned_to: "",
      notes: "",
    });
    setDialogOpen(true);
  };

  const openEdit = (lead: Lead) => {
    setEditing(lead);
    setSavingError(null);
    reset({
      title: lead.title,
      contact_name: lead.contact_name,
      company_name: lead.company_name ?? "",
      email: lead.email ?? "",
      phone: lead.phone ?? "",
      source: lead.source,
      product_category: lead.product_category,
      status: lead.status,
      priority: lead.priority,
      estimated_value: Number(lead.estimated_value ?? 0),
      assigned_to: lead.assigned_to ?? "",
      notes: lead.notes ?? "",
    });
    setDialogOpen(true);
  };

  const onSubmit = async (values: LeadFormValues) => {
    const supabase = createClient();
    if (!supabase) return;
    setSavingError(null);

    const payload: LeadWritePayload = {
      title: values.title.trim(),
      contact_name: values.contact_name.trim(),
      company_name: values.company_name?.trim() || null,
      email: values.email?.trim() || null,
      phone: values.phone?.trim() || null,
      source: values.source,
      product_category: values.product_category,
      status: values.status,
      priority: values.priority,
      estimated_value: Number(values.estimated_value || 0),
      assigned_to: values.assigned_to || null,
      notes: values.notes?.trim() || null,
    };

    const result = editing
      ? await updateLead(supabase, editing.id, payload)
      : await createLead(supabase, payload);

    if (result.error) {
      setSavingError(result.error);
      return;
    }

    setDialogOpen(false);
    showFeedback(
      "success",
      editing
        ? `Lead "${payload.title}" updated successfully.`
        : `Lead "${payload.title}" added successfully.`
    );
    await loadData();
  };

  const openDeleteConfirm = (lead: Lead) => {
    setDeleteError(null);
    setDeleteTarget(lead);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const supabase = createClient();
    if (!supabase) return;

    setDeleting(true);
    setDeleteError(null);
    const result = await deleteLead(supabase, deleteTarget.id);
    setDeleting(false);

    if (result.error) {
      setDeleteError(result.error);
      return;
    }

    const deletedTitle = deleteTarget.title;
    setDeleteTarget(null);
    showFeedback("success", `Lead "${deletedTitle}" deleted.`);
    await loadData();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Lead Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Track sources, product categories, priorities, and sales executive assignments.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {configured && (
            <Button
              variant="outline"
              size="sm"
              onClick={loadData}
              disabled={loading}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          )}
          <Button onClick={openCreate} disabled={!configured || loading}>
            <Plus className="h-4 w-4" />
            New Lead
          </Button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-destructive"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-destructive" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="rounded p-0.5 hover:bg-black/5 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {!configured ? (
        <SupabaseSetupCard />
      ) : (
        <>
          {/* RLS / Auth Notice when not signed in */}
          {!authLoading && !user && (
            <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div className="text-xs text-amber-900 leading-relaxed">
                  <p className="font-semibold">Authentication required by RLS policies</p>
                  <p className="text-amber-800/90">
                    The <code className="rounded bg-white/80 px-1 py-0.5 font-mono text-[11px]">public.leads</code>{" "}
                    table has Row Level Security enabled for authenticated users only. Sign in to view, create, edit, or delete leads.
                  </p>
                </div>
              </div>
              <Link href="/login" className="shrink-0">
                <Button size="sm" variant="outline" className="border-amber-300 bg-white hover:bg-amber-50">
                  Sign in
                </Button>
              </Link>
            </div>
          )}

          {/* Search & Filters */}
          <Card className="p-4">
            <div className="grid gap-3 md:grid-cols-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search leads, contacts, company..."
                  className="pl-9"
                  aria-label="Search leads"
                />
              </div>
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by status"
              >
                <option value="All">All Statuses</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
              <Select
                value={sourceFilter}
                onChange={(e) => {
                  setSourceFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by source"
              >
                <option value="All">All Sources</option>
                {SOURCES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
              <Select
                value={priorityFilter}
                onChange={(e) => {
                  setPriorityFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by priority"
              >
                <option value="All">All Priorities</option>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </Select>
            </div>
            {hasActiveFilters && (
              <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 text-xs text-muted-foreground">
                <span>
                  {filtered.length} matching {filtered.length === 1 ? "lead" : "leads"}
                </span>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="font-medium text-primary hover:underline cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            )}
          </Card>

          {/* Content States */}
          {loading ? (
            <LoadingState label="Loading leads from Supabase..." />
          ) : error ? (
            <div className="space-y-3">
              <ErrorState message={error} onRetry={loadData} />
              {isRlsError && !user && (
                <div className="text-center">
                  <Link href="/login">
                    <Button size="sm">Sign in to access Leads</Button>
                  </Link>
                </div>
              )}
            </div>
          ) : leads.length === 0 ? (
            <EmptyState
              title="No leads in your database yet"
              description={
                !user
                  ? "Sign in with a Supabase account to access existing leads, or add a new lead once authenticated."
                  : "Create your first lead or run supabase/seed.sql in your Supabase SQL Editor to load sample records."
              }
              action={
                <Button size="sm" onClick={openCreate}>
                  <Plus className="h-4 w-4" /> Add Lead
                </Button>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No matching leads found"
              description="Try adjusting your search term or clearing the active status, source, or priority filters."
              action={
                <Button size="sm" variant="outline" onClick={clearFilters}>
                  Clear Filters
                </Button>
              }
            />
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Lead / Company</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Source / Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead className="text-right">Est. Value</TableHead>
                    <TableHead>Assigned</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paged.map((lead) => (
                    <TableRow key={lead.id}>
                      <TableCell>
                        <div className="font-medium text-foreground">{lead.title}</div>
                        <div className="text-xs text-muted-foreground">{lead.company_name || "—"}</div>
                      </TableCell>
                      <TableCell>
                        <div>{lead.contact_name}</div>
                        <div className="text-xs text-muted-foreground">{lead.email || lead.phone || "—"}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-medium">{lead.source}</div>
                        <div className="text-xs text-muted-foreground">{lead.product_category}</div>
                      </TableCell>
                      <TableCell><LeadStatusBadge status={lead.status} /></TableCell>
                      <TableCell><PriorityBadge priority={lead.priority} /></TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatCurrency(lead.estimated_value)}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {lead.assignee?.full_name || "Unassigned"}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDate(lead.created_at)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(lead)}
                            aria-label={`Edit ${lead.title}`}
                            title="Edit lead"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDeleteConfirm(lead)}
                            aria-label={`Delete ${lead.title}`}
                            title="Delete lead"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <PaginationControls
                page={safePage}
                pageSize={PAGE_SIZE}
                total={filtered.length}
                onPageChange={setPage}
              />
            </Card>
          )}
        </>
      )}

      {/* Create / Edit Lead Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editing ? "Edit Lead" : "Create New Lead"}
        description="Validated with Zod and persisted directly to Supabase public.leads."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {savingError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-destructive">
              {savingError}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="title">Lead Title *</Label>
              <Input id="title" {...register("title")} placeholder="e.g. Aether Enterprise Suite Rollout" />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact_name">Contact Name *</Label>
              <Input id="contact_name" {...register("contact_name")} />
              {errors.contact_name && <p className="text-xs text-destructive">{errors.contact_name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="company_name">Company Name</Label>
              <Input id="company_name" {...register("company_name")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register("email")} />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" {...register("phone")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="source">Lead Source</Label>
              <Select id="source" {...register("source")}>
                {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="product_category">Product Category</Label>
              <Select id="product_category" {...register("product_category")}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="status">Status</Label>
              <Select id="status" {...register("status")}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="priority">Priority</Label>
              <Select id="priority" {...register("priority")}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="estimated_value">Estimated Value (INR)</Label>
              <Input id="estimated_value" type="number" step="1000" {...register("estimated_value")} />
              {errors.estimated_value && (
                <p className="text-xs text-destructive">{errors.estimated_value.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="assigned_to">Assign Sales Executive</Label>
              <Select id="assigned_to" {...register("assigned_to")}>
                <option value="">Unassigned</option>
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>{p.full_name}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" {...register("notes")} placeholder="Qualification notes, requirements, next steps..." />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {editing ? "Save Changes" : "Create Lead"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
        title="Delete Lead"
        description="This action permanently removes the record from Supabase."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          {deleteError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-destructive">
              {deleteError}
            </div>
          )}
          <p className="text-sm text-foreground">
            Are you sure you want to delete{" "}
            <span className="font-semibold">&ldquo;{deleteTarget?.title}&rdquo;</span>?
            This cannot be undone.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={confirmDelete}
            >
              {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete Lead
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export default function LeadsPage() {
  return (
    <React.Suspense fallback={<LoadingState label="Preparing leads workspace..." />}>
      <LeadsContent />
    </React.Suspense>
  );
}
