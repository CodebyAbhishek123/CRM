"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { activitySchema, type ActivityFormValues } from "@/lib/validators";
import { formatDateTime } from "@/lib/utils";
import type { Activity, Company, Profile } from "@/types/crm";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  SupabaseSetupCard,
} from "@/components/shared/states";
import { ActivityStatusBadge, PriorityBadge } from "@/components/shared/status-badges";

const TYPES = ["Call", "Meeting", "Visit", "Email", "Task"];
const STATUSES = ["Scheduled", "In Progress", "Completed", "Cancelled"];

export default function ActivitiesPage() {
  const configured = isSupabaseConfigured();
  const [activities, setActivities] = React.useState<Activity[]>([]);
  const [companies, setCompanies] = React.useState<Company[]>([]);
  const [profiles, setProfiles] = React.useState<Profile[]>([]);
  const [typeFilter, setTypeFilter] = React.useState("All");
  const [loading, setLoading] = React.useState(configured);
  const [error, setError] = React.useState<string | null>(null);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Activity | null>(null);

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<ActivityFormValues>({
    resolver: zodResolver(activitySchema) as never,
    defaultValues: { type: "Call", status: "Scheduled", priority: "Medium" },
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
      const [aRes, cRes, pRes] = await Promise.all([
        supabase
          .from("activities")
          .select("*, company:companies(id,name), assignee:profiles(id,full_name)")
          .order("due_at", { ascending: true }),
        supabase.from("companies").select("id,name").order("name"),
        supabase.from("profiles").select("id,full_name"),
      ]);
      if (aRes.error) throw aRes.error;
      setActivities((aRes.data ?? []) as Activity[]);
      setCompanies((cRes.data ?? []) as Company[]);
      setProfiles((pRes.data ?? []) as Profile[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load activities.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = activities.filter((a) => typeFilter === "All" || a.type === typeFilter);

  const markComplete = async (act: Activity) => {
    const supabase = createClient();
    if (!supabase) return;
    await supabase
      .from("activities")
      .update({ status: "Completed", completed_at: new Date().toISOString() })
      .eq("id", act.id);
    await loadData();
  };

  const onSubmit = async (values: ActivityFormValues) => {
    const supabase = createClient();
    if (!supabase) return;
    const payload = {
      type: values.type,
      subject: values.subject,
      description: values.description || null,
      status: values.status,
      priority: values.priority,
      due_at: new Date(values.due_at).toISOString(),
      company_id: values.company_id || null,
      assigned_to: values.assigned_to || null,
    };
    const res = editing
      ? await supabase.from("activities").update(payload).eq("id", editing.id)
      : await supabase.from("activities").insert(payload);
    if (res.error) alert(res.error.message);
    else {
      setDialogOpen(false);
      await loadData();
    }
  };

  const handleDelete = async (act: Activity) => {
    if (!confirm(`Delete activity "${act.subject}"?`)) return;
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("activities").delete().eq("id", act.id);
    await loadData();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Activities & Follow-ups</h1>
          <p className="text-xs text-muted-foreground">
            Manage calls, meetings, field visits, emails, and scheduled follow-up tasks.
          </p>
        </div>
        <Button
          disabled={!configured}
          onClick={() => {
            setEditing(null);
            const defaultDue = new Date(Date.now() + 86400000).toISOString().slice(0, 16);
            reset({ type: "Call", subject: "", description: "", status: "Scheduled", priority: "Medium", due_at: defaultDue, company_id: "", assigned_to: "" });
            setDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Schedule Activity
        </Button>
      </div>

      {!configured ? (
        <SupabaseSetupCard />
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {["All", ...TYPES].map((t) => (
              <Button
                key={t}
                variant={typeFilter === t ? "default" : "outline"}
                size="sm"
                onClick={() => setTypeFilter(t)}
              >
                {t}
              </Button>
            ))}
          </div>

          {loading ? (
            <LoadingState label="Loading activity timeline..." />
          ) : error ? (
            <ErrorState message={error} onRetry={loadData} />
          ) : filtered.length === 0 ? (
            <EmptyState title="No activities scheduled" description="Schedule a call, meeting, visit, or task to build your timeline." />
          ) : (
            <div className="space-y-3">
              {filtered.map((act) => (
                <Card key={act.id} className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline">{act.type}</Badge>
                      <span className="text-sm font-semibold">{act.subject}</span>
                      <PriorityBadge priority={act.priority} />
                      <ActivityStatusBadge status={act.status} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {act.company?.name || "General"} · Due {formatDateTime(act.due_at)} · Owner: {act.assignee?.full_name || "Unassigned"}
                    </p>
                    {act.description && <p className="text-xs text-foreground/80">{act.description}</p>}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {act.status !== "Completed" && (
                      <Button variant="outline" size="sm" onClick={() => markComplete(act)}>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        Complete
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditing(act);
                        reset({
                          type: act.type,
                          subject: act.subject,
                          description: act.description ?? "",
                          status: act.status,
                          priority: act.priority,
                          due_at: act.due_at ? new Date(act.due_at).toISOString().slice(0, 16) : "",
                          company_id: act.company_id ?? "",
                          assigned_to: act.assigned_to ?? "",
                        });
                        setDialogOpen(true);
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(act)}>
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen} title={editing ? "Edit Activity" : "Schedule Activity"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select {...register("type")}>
                {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select {...register("status")}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Subject *</Label>
              <Input {...register("subject")} placeholder="e.g. Q1 Proposal Follow-up Call" />
            </div>
            <div className="space-y-1.5">
              <Label>Due Date & Time *</Label>
              <Input type="datetime-local" {...register("due_at")} />
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select {...register("priority")}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Company</Label>
              <Select {...register("company_id")}>
                <option value="">None</option>
                {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Assigned To</Label>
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
              Save Activity
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
