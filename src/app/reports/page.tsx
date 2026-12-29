"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, RefreshCw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { formatCurrency } from "@/lib/utils";
import type { Activity, Lead, Opportunity } from "@/types/crm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ErrorState,
  LoadingState,
  SupabaseSetupCard,
} from "@/components/shared/states";

export default function ReportsPage() {
  const configured = isSupabaseConfigured();
  const [loading, setLoading] = React.useState(configured);
  const [error, setError] = React.useState<string | null>(null);
  const [leads, setLeads] = React.useState<Lead[]>([]);
  const [opportunities, setOpportunities] = React.useState<Opportunity[]>([]);
  const [activities, setActivities] = React.useState<Activity[]>([]);

  const loadReports = React.useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [l, o, a] = await Promise.all([
        supabase.from("leads").select("*, assignee:profiles(id,full_name)"),
        supabase.from("opportunities").select("*, owner:profiles(id,full_name)"),
        supabase.from("activities").select("*, assignee:profiles(id,full_name)"),
      ]);
      if (l.error) throw l.error;
      if (o.error) throw o.error;
      if (a.error) throw a.error;
      setLeads((l.data ?? []) as Lead[]);
      setOpportunities((o.data ?? []) as Opportunity[]);
      setActivities((a.data ?? []) as Activity[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load report data.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadReports();
  }, [loadReports]);

  const leadStatusData = ["New", "Contacted", "Qualified", "Proposal", "Converted", "Unqualified"].map(
    (status) => ({
      status,
      count: leads.filter((l) => l.status === status).length,
    })
  );

  const activityTypeData = ["Call", "Meeting", "Visit", "Email", "Task"].map((type) => ({
    type,
    count: activities.filter((a) => a.type === type).length,
  }));

  const teamPerformance = Object.values(
    opportunities.reduce<Record<string, { name: string; deals: number; value: number; won: number }>>(
      (acc, opp) => {
        const key = opp.owner?.full_name || "Unassigned";
        if (!acc[key]) acc[key] = { name: key, deals: 0, value: 0, won: 0 };
        acc[key].deals += 1;
        acc[key].value += Number(opp.deal_value || 0);
        if (opp.status === "Won") acc[key].won += 1;
        return acc;
      },
      {}
    )
  );

  const totalLeads = leads.length;
  const convertedLeads = leads.filter((l) => l.status === "Converted" || l.status === "Qualified").length;
  const conversionRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;
  const totalPipeline = opportunities.reduce((s, o) => s + Number(o.deal_value || 0), 0);

  const exportCsv = () => {
    const rows = [
      ["Metric", "Value"],
      ["Total Leads", String(totalLeads)],
      ["Qualified/Converted Rate", `${conversionRate}%`],
      ["Total Pipeline Value", String(totalPipeline)],
      ["Total Activities", String(activities.length)],
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nexora-crm-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-xs text-muted-foreground">
            Sales reports, lead conversion funnel, team performance, and activity insights.
          </p>
        </div>
        {configured && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={loadReports}>
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
            <Button size="sm" onClick={exportCsv}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </div>
        )}
      </div>

      {!configured ? (
        <SupabaseSetupCard />
      ) : loading ? (
        <LoadingState label="Generating reports from database..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadReports} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground">Total Leads</p>
                <p className="mt-1.5 text-2xl font-bold">{totalLeads}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground">Conversion / Qualified Rate</p>
                <p className="mt-1.5 text-2xl font-bold">{conversionRate}%</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground">Total Pipeline Value</p>
                <p className="mt-1.5 text-2xl font-bold">{formatCurrency(totalPipeline)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground">Total Activities</p>
                <p className="mt-1.5 text-2xl font-bold">{activities.length}</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Lead Conversion Breakdown</CardTitle>
                <CardDescription>Count of leads by current funnel stage</CardDescription>
              </CardHeader>
              <CardContent className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={leadStatusData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="status" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Activity Report by Type</CardTitle>
                <CardDescription>Distribution across calls, meetings, visits, emails, and tasks</CardDescription>
              </CardHeader>
              <CardContent className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activityTypeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="type" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Team Performance</CardTitle>
              <CardDescription>Opportunities and revenue grouped by assigned executive</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/60 border-y border-border">
                    <tr>
                      <th className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground">Owner</th>
                      <th className="px-4 py-2.5 text-right text-xs font-semibold text-muted-foreground">Deals</th>
                      <th className="px-4 py-2.5 text-right text-xs font-semibold text-muted-foreground">Won</th>
                      <th className="px-4 py-2.5 text-right text-xs font-semibold text-muted-foreground">Pipeline Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {teamPerformance.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-xs text-muted-foreground">
                          No opportunity records yet.
                        </td>
                      </tr>
                    ) : (
                      teamPerformance.map((row) => (
                        <tr key={row.name}>
                          <td className="px-4 py-3 font-medium">{row.name}</td>
                          <td className="px-4 py-3 text-right">{row.deals}</td>
                          <td className="px-4 py-3 text-right">{row.won}</td>
                          <td className="px-4 py-3 text-right font-medium">{formatCurrency(row.value)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
