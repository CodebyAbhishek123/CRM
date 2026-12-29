"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { opportunitySchema, type OpportunityFormValues } from "@/lib/validators";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Company, Opportunity, OpportunityStage, Profile } from "@/types/crm";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  ErrorState,
  LoadingState,
  SupabaseSetupCard,
} from "@/components/shared/states";
import { OpportunityStatusBadge } from "@/components/shared/status-badges";

const STAGES: OpportunityStage[] = [
  "Discovery",
  "Qualification",
  "Proposal",
  "Negotiation",
  "Closed Won",
  "Closed Lost",
];

export default function OpportunitiesPage() {
  const configured = isSupabaseConfigured();
  const [opps, setOpps] = React.useState<Opportunity[]>([]);
  const [companies, setCompanies] = React.useState<Company[]>([]);
  const [profiles, setProfiles] = React.useState<Profile[]>([]);
  const [loading, setLoading] = React.useState(configured);
  const [error, setError] = React.useState<string | null>(null);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Opportunity | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OpportunityFormValues>({
    resolver: zodResolver(opportunitySchema) as never,
    defaultValues: {
      stage: "Discovery",
      status: "Pending",
      deal_value: 0,
      probability: 25,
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
    try {
      const [oRes, cRes, pRes] = await Promise.all([
        supabase
          .from("opportunities")
          .select("*, company:companies(id,name), owner:profiles(id,full_name)")
          .order("created_at", { ascending: false }),
        supabase.from("companies").select("id,name").order("name"),
        supabase.from("profiles").select("id,full_name"),
      ]);
      if (oRes.error) throw oRes.error;
      setOpps((oRes.data ?? []) as Opportunity[]);
      setCompanies((cRes.data ?? []) as Company[]);
      setProfiles((pRes.data ?? []) as Profile[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load opportunities.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const moveStage = async (opp: Opportunity, nextStage: OpportunityStage) => {
    const supabase = createClient();
    if (!supabase) return;
    const nextStatus =
      nextStage === "Closed Won" ? "Won" : nextStage === "Closed Lost" ? "Lost" : "Pending";
    const nextProb =
      nextStage === "Closed Won"
        ? 100
        : nextStage === "Closed Lost"
        ? 0
        : nextStage === "Negotiation"
        ? 80
        : nextStage === "Proposal"
        ? 60
        : nextStage === "Qualification"
        ? 40
        : 25;

    const { error: updError } = await supabase
      .from("opportunities")
      .update({
        stage: nextStage,
        status: nextStatus,
        probability: nextProb,
        updated_at: new Date().toISOString(),
      })
      .eq("id", opp.id);

    if (updError) alert(updError.message);
    else await loadData();
  };

  const onSubmit = async (values: OpportunityFormValues) => {
    const supabase = createClient();
    if (!supabase) return;
    const payload = {
      name: values.name,
      company_id: values.company_id || null,
      stage: values.stage,
      status:
        values.stage === "Closed Won"
          ? "Won"
          : values.stage === "Closed Lost"
          ? "Lost"
          : values.status,
      deal_value: Number(values.deal_value || 0),
      probability: Number(values.probability || 0),
      expected_close_date: values.expected_close_date || null,
      owner_id: values.owner_id || null,
      notes: values.notes || null,
      updated_at: new Date().toISOString(),
    };
    const res = editing
      ? await supabase.from("opportunities").update(payload).eq("id", editing.id)
      : await supabase.from("opportunities").insert(payload);
    if (res.error) {
      alert(res.error.message);
      return;
    }
    setDialogOpen(false);
    await loadData();
  };

  const handleDelete = async (opp: Opportunity) => {
    if (!confirm(`Delete opportunity "${opp.name}"?`)) return;
    const supabase = createClient();
    if (!supabase) return;
    const { error: err } = await supabase.from("opportunities").delete().eq("id", opp.id);
    if (err) alert(err.message);
    else await loadData();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Opportunities Pipeline</h1>
          <p className="text-xs text-muted-foreground">
            Kanban board tracking deal value, closing dates, and won/lost/pending outcomes.
          </p>
        </div>
        <Button
          disabled={!configured}
          onClick={() => {
            setEditing(null);
            reset({ name: "", stage: "Discovery", status: "Pending", deal_value: 0, probability: 25, company_id: "", owner_id: "", expected_close_date: "", notes: "" });
            setDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          New Opportunity
        </Button>
      </div>

      {!configured ? (
        <SupabaseSetupCard />
      ) : loading ? (
        <LoadingState label="Loading sales pipeline..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : (
        <div className="grid gap-4 overflow-x-auto pb-2 md:grid-cols-2 xl:grid-cols-6">
          {STAGES.map((stage) => {
            const stageOpps = opps.filter((o) => o.stage === stage);
            const stageTotal = stageOpps.reduce((s, o) => s + Number(o.deal_value || 0), 0);
            return (
              <div
                key={stage}
                className="flex flex-col rounded-xl border border-border bg-muted/40 p-3 min-w-[240px]"
              >
                <div className="mb-3 flex items-start justify-between gap-2 border-b border-border pb-2">
                  <div>
                    <h2 className="text-xs font-semibold text-foreground">{stage}</h2>
                    <p className="text-[11px] text-muted-foreground">
                      {formatCurrency(stageTotal)}
                    </p>
                  </div>
                  <span className="rounded-full bg-card px-2 py-0.5 text-[11px] font-medium border border-border">
                    {stageOpps.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {stageOpps.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-border p-4 text-center text-[11px] text-muted-foreground">
                      No deals in {stage}
                    </div>
                  ) : (
                    stageOpps.map((opp) => (
                      <Card key={opp.id} className="p-3 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-xs font-semibold leading-snug text-foreground">
                            {opp.name}
                          </h3>
                          <OpportunityStatusBadge status={opp.status} />
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {opp.company?.name || "No company linked"}
                        </p>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-primary">
                            {formatCurrency(opp.deal_value)}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {opp.probability}%
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          Close: {formatDate(opp.expected_close_date)}
                        </p>
                        <div className="flex items-center gap-1 pt-1 border-t border-border">
                          <Select
                            className="h-7 text-[11px] px-2 flex-1"
                            value={opp.stage}
                            onChange={(e) => moveStage(opp, e.target.value as OpportunityStage)}
                          >
                            {STAGES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </Select>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => {
                              setEditing(opp);
                              reset({
                                name: opp.name,
                                company_id: opp.company_id ?? "",
                                stage: opp.stage,
                                status: opp.status,
                                deal_value: opp.deal_value,
                                probability: opp.probability,
                                expected_close_date: opp.expected_close_date ?? "",
                                owner_id: opp.owner_id ?? "",
                                notes: opp.notes ?? "",
                              });
                              setDialogOpen(true);
                            }}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => handleDelete(opp)}
                          >
                            <Trash2 className="h-3 w-3 text-destructive" />
                          </Button>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editing ? "Edit Opportunity" : "New Opportunity"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Deal Name *</Label>
              <Input {...register("name")} placeholder="e.g. Vanguard RM Expansion" />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Company</Label>
              <Select {...register("company_id")}>
                <option value="">None</option>
                {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Owner</Label>
              <Select {...register("owner_id")}>
                <option value="">Unassigned</option>
                {profiles.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Stage</Label>
              <Select {...register("stage")}>
                {STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Deal Value (INR)</Label>
              <Input type="number" {...register("deal_value")} />
            </div>
            <div className="space-y-1.5">
              <Label>Probability (%)</Label>
              <Input type="number" min={0} max={100} {...register("probability")} />
            </div>
            <div className="space-y-1.5">
              <Label>Expected Close Date</Label>
              <Input type="date" {...register("expected_close_date")} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Notes</Label>
              <Textarea {...register("notes")} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Deal
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
