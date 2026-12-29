"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { campaignSchema, type CampaignFormValues } from "@/lib/validators";
import { formatCurrency } from "@/lib/utils";
import type { Campaign } from "@/types/crm";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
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
import { CampaignStatusBadge } from "@/components/shared/status-badges";

export default function MarketingPage() {
  const configured = isSupabaseConfigured();
  const [campaigns, setCampaigns] = React.useState<Campaign[]>([]);
  const [loading, setLoading] = React.useState(configured);
  const [error, setError] = React.useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Campaign | null>(null);

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignSchema) as never,
    defaultValues: { channel: "Email", status: "Active", budget: 0, spent: 0, audience_count: 0, leads_generated: 0, conversions: 0 },
  });

  const loadData = React.useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase.from("campaigns").select("*").order("created_at", { ascending: false });
    if (err) setError(err.message);
    else setCampaigns((data ?? []) as Campaign[]);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const totalBudget = campaigns.reduce((s, c) => s + Number(c.budget || 0), 0);
  const totalLeads = campaigns.reduce((s, c) => s + Number(c.leads_generated || 0), 0);
  const totalConversions = campaigns.reduce((s, c) => s + Number(c.conversions || 0), 0);
  const totalAudience = campaigns.reduce((s, c) => s + Number(c.audience_count || 0), 0);

  const onSubmit = async (values: CampaignFormValues) => {
    const supabase = createClient();
    if (!supabase) return;
    const payload = {
      ...values,
      start_date: values.start_date || null,
      end_date: values.end_date || null,
    };
    const res = editing
      ? await supabase.from("campaigns").update(payload).eq("id", editing.id)
      : await supabase.from("campaigns").insert(payload);
    if (res.error) alert(res.error.message);
    else {
      setDialogOpen(false);
      await loadData();
    }
  };

  const handleDelete = async (c: Campaign) => {
    if (!confirm(`Delete campaign "${c.name}"?`)) return;
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("campaigns").delete().eq("id", c.id);
    await loadData();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Marketing Campaigns</h1>
          <p className="text-xs text-muted-foreground">
            Manage campaigns, customer segmentation, spend, and conversion metrics.
          </p>
        </div>
        <Button
          disabled={!configured}
          onClick={() => {
            setEditing(null);
            reset({ name: "", channel: "Email", segment: "All Enterprise", status: "Active", budget: 0, spent: 0, audience_count: 0, leads_generated: 0, conversions: 0 });
            setDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          New Campaign
        </Button>
      </div>

      {!configured ? (
        <SupabaseSetupCard />
      ) : loading ? (
        <LoadingState label="Loading marketing campaigns..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Total Budget</p><p className="mt-1.5 text-2xl font-bold">{formatCurrency(totalBudget)}</p></CardContent></Card>
            <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Segmented Audience</p><p className="mt-1.5 text-2xl font-bold">{totalAudience.toLocaleString("en-IN")}</p></CardContent></Card>
            <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Leads Generated</p><p className="mt-1.5 text-2xl font-bold">{totalLeads}</p></CardContent></Card>
            <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Conversions</p><p className="mt-1.5 text-2xl font-bold">{totalConversions}</p></CardContent></Card>
          </div>

          {campaigns.length === 0 ? (
            <EmptyState title="No campaigns yet" description="Launch your first campaign to track audience reach and conversions." />
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Campaign</TableHead>
                    <TableHead>Channel</TableHead>
                    <TableHead>Segment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Budget / Spent</TableHead>
                    <TableHead className="text-right">Leads</TableHead>
                    <TableHead className="text-right">Conv.</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {campaigns.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">{c.name}</TableCell>
                      <TableCell>{c.channel}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{c.segment}</TableCell>
                      <TableCell><CampaignStatusBadge status={c.status} /></TableCell>
                      <TableCell className="text-right text-xs">
                        <div className="font-medium">{formatCurrency(c.budget)}</div>
                        <div className="text-muted-foreground">{formatCurrency(c.spent)} spent</div>
                      </TableCell>
                      <TableCell className="text-right">{c.leads_generated}</TableCell>
                      <TableCell className="text-right font-medium text-emerald-600">{c.conversions}</TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditing(c);
                              reset({
                                name: c.name,
                                channel: c.channel,
                                segment: c.segment,
                                status: c.status,
                                budget: c.budget,
                                spent: c.spent,
                                audience_count: c.audience_count,
                                leads_generated: c.leads_generated,
                                conversions: c.conversions,
                                start_date: c.start_date ?? "",
                                end_date: c.end_date ?? "",
                              });
                              setDialogOpen(true);
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(c)}>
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen} title={editing ? "Edit Campaign" : "New Campaign"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Campaign Name *</Label>
              <Input {...register("name")} />
            </div>
            <div className="space-y-1.5">
              <Label>Channel</Label>
              <Select {...register("channel")}>
                {["Email", "LinkedIn", "Webinar", "Paid Search", "Event", "Outbound"].map((ch) => (
                  <option key={ch} value={ch}>{ch}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select {...register("status")}>
                {["Draft", "Active", "Paused", "Completed"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Target Segment *</Label>
              <Input {...register("segment")} />
            </div>
            <div className="space-y-1.5">
              <Label>Budget (INR)</Label>
              <Input type="number" {...register("budget")} />
            </div>
            <div className="space-y-1.5">
              <Label>Spent (INR)</Label>
              <Input type="number" {...register("spent")} />
            </div>
            <div className="space-y-1.5">
              <Label>Audience Count</Label>
              <Input type="number" {...register("audience_count")} />
            </div>
            <div className="space-y-1.5">
              <Label>Leads Generated</Label>
              <Input type="number" {...register("leads_generated")} />
            </div>
            <div className="space-y-1.5">
              <Label>Conversions</Label>
              <Input type="number" {...register("conversions")} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Campaign
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
