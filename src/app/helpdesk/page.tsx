"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { ticketSchema, type TicketFormValues } from "@/lib/validators";
import { formatDateTime } from "@/lib/utils";
import type { Company, Profile, Ticket } from "@/types/crm";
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
  SupabaseSetupCard,
} from "@/components/shared/states";
import { PriorityBadge, TicketStatusBadge } from "@/components/shared/status-badges";

export default function HelpdeskPage() {
  const configured = isSupabaseConfigured();
  const [tickets, setTickets] = React.useState<Ticket[]>([]);
  const [companies, setCompanies] = React.useState<Company[]>([]);
  const [profiles, setProfiles] = React.useState<Profile[]>([]);
  const [statusFilter, setStatusFilter] = React.useState("All");
  const [loading, setLoading] = React.useState(configured);
  const [error, setError] = React.useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Ticket | null>(null);

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<TicketFormValues>({
    resolver: zodResolver(ticketSchema) as never,
    defaultValues: { status: "Open", priority: "Medium", category: "Technical" },
  });

  const loadData = React.useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [tRes, cRes, pRes] = await Promise.all([
        supabase
          .from("tickets")
          .select("*, company:companies(id,name), assignee:profiles(id,full_name)")
          .order("created_at", { ascending: false }),
        supabase.from("companies").select("id,name").order("name"),
        supabase.from("profiles").select("id,full_name"),
      ]);
      if (tRes.error) throw tRes.error;
      setTickets((tRes.data ?? []) as Ticket[]);
      setCompanies((cRes.data ?? []) as Company[]);
      setProfiles((pRes.data ?? []) as Profile[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tickets.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = tickets.filter((t) => statusFilter === "All" || t.status === statusFilter);

  const onSubmit = async (values: TicketFormValues) => {
    const supabase = createClient();
    if (!supabase) return;
    const payload = {
      subject: values.subject,
      description: values.description || null,
      status: values.status,
      priority: values.priority,
      category: values.category || "Technical",
      company_id: values.company_id || null,
      assigned_to: values.assigned_to || null,
      resolved_at: values.status === "Resolved" || values.status === "Closed" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    };
    const res = editing
      ? await supabase.from("tickets").update(payload).eq("id", editing.id)
      : await supabase.from("tickets").insert({
          ...payload,
          ticket_number: `NX-${Math.floor(1050 + Math.random() * 8900)}`,
        });
    if (res.error) alert(res.error.message);
    else {
      setDialogOpen(false);
      await loadData();
    }
  };

  const handleDelete = async (t: Ticket) => {
    if (!confirm(`Delete ticket ${t.ticket_number}?`)) return;
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("tickets").delete().eq("id", t.id);
    await loadData();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Helpdesk Tickets</h1>
          <p className="text-xs text-muted-foreground">
            Track customer support issues with priority, assignment, and resolution workflows.
          </p>
        </div>
        <Button
          disabled={!configured}
          onClick={() => {
            setEditing(null);
            reset({ subject: "", description: "", status: "Open", priority: "Medium", category: "Technical", company_id: "", assigned_to: "" });
            setDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          New Ticket
        </Button>
      </div>

      {!configured ? (
        <SupabaseSetupCard />
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {["All", "Open", "In Progress", "Resolved", "Closed"].map((s) => (
              <Button key={s} size="sm" variant={statusFilter === s ? "default" : "outline"} onClick={() => setStatusFilter(s)}>
                {s}
              </Button>
            ))}
          </div>

          {loading ? (
            <LoadingState label="Loading support tickets..." />
          ) : error ? (
            <ErrorState message={error} onRetry={loadData} />
          ) : filtered.length === 0 ? (
            <EmptyState title="No tickets found" description="Create a ticket to track customer inquiries or technical requests." />
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticket #</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Assigned</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="font-mono text-xs font-semibold">{t.ticket_number}</TableCell>
                      <TableCell>
                        <div className="font-medium">{t.subject}</div>
                        <div className="text-xs text-muted-foreground">{t.category || "General"}</div>
                      </TableCell>
                      <TableCell>{t.company?.name || "—"}</TableCell>
                      <TableCell><TicketStatusBadge status={t.status} /></TableCell>
                      <TableCell><PriorityBadge priority={t.priority} /></TableCell>
                      <TableCell className="text-xs text-muted-foreground">{t.assignee?.full_name || "Unassigned"}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDateTime(t.created_at)}</TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditing(t);
                              reset({
                                subject: t.subject,
                                description: t.description ?? "",
                                status: t.status,
                                priority: t.priority,
                                category: t.category ?? "Technical",
                                company_id: t.company_id ?? "",
                                assigned_to: t.assigned_to ?? "",
                              });
                              setDialogOpen(true);
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(t)}>
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen} title={editing ? `Edit ${editing.ticket_number}` : "Create Support Ticket"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Subject *</Label>
              <Input {...register("subject")} />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select {...register("status")}>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select {...register("priority")}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Input {...register("category")} />
            </div>
            <div className="space-y-1.5">
              <Label>Company</Label>
              <Select {...register("company_id")}>
                <option value="">None</option>
                {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Assigned Agent</Label>
              <Select {...register("assigned_to")}>
                <option value="">Unassigned</option>
                {profiles.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Description</Label>
              <Textarea {...register("description")} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Ticket
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
