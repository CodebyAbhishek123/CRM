"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Calendar, Download, RefreshCw } from "lucide-react";
import {
  AI_BUSINESS_INSIGHTS,
  DASHBOARD_KPIS,
  LEAD_CONVERSION_DATA,
  MONTHLY_REVENUE_12M,
  PIPELINE_STAGES,
  RECENT_ACTIVITIES,
  TOP_PERFORMERS,
  UPCOMING_FOLLOWUPS,
} from "@/data/dashboard-mock";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { ConversionChart } from "@/components/dashboard/conversion-chart";
import { PipelineSummary } from "@/components/dashboard/pipeline-summary";
import { RecentActivitiesTable } from "@/components/dashboard/recent-activities-table";
import { UpcomingFollowUps } from "@/components/dashboard/upcoming-followups";
import { TopPerformers } from "@/components/dashboard/top-performers";
import { AiInsightsCard } from "@/components/dashboard/ai-insights-card";

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-[132px] rounded-xl border border-[#E2E8F0] bg-white"
          />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-[360px] rounded-xl border border-[#E2E8F0] bg-white lg:col-span-8" />
        <div className="h-[360px] rounded-xl border border-[#E2E8F0] bg-white lg:col-span-4" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [dateLabel, setDateLabel] = React.useState<string>("");
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  // Compute formatted date client-side to remain prerender-safe under Next.js 16 Cache Components
  React.useEffect(() => {
    setDateLabel(
      new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => setIsRefreshing(false), 450);
  };

  const handleExportSummary = () => {
    const rows = [
      ["Metric", "Value", "Trend"],
      ...DASHBOARD_KPIS.map((k) => [k.label, k.value, k.change]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "nexora-crm-dashboard-summary.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
              Welcome back, Abhishek
            </h1>
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-[#2563EB]">
              Illustrative Data
            </span>
          </div>
          <p className="flex items-center gap-1.5 text-sm text-[#64748B]">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>{dateLabel || "Business Overview"}</span>
            <span className="text-slate-300">·</span>
            <span>Here&apos;s your sales and pipeline summary.</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-xs font-medium text-[#0F172A] shadow-xs hover:bg-[#F8FAFC] transition-colors disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-slate-500 ${
                isRefreshing ? "animate-spin" : ""
              }`}
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportSummary}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#2563EB] px-3.5 text-xs font-medium text-white shadow-xs hover:bg-[#1D4ED8] transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export Summary
          </button>
        </div>
      </motion.div>

      {isRefreshing ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          {/* Row 1: KPI Cards */}
          <section
            aria-label="Key performance indicators"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {DASHBOARD_KPIS.map((kpi, index) => (
              <KpiCard key={kpi.id} kpi={kpi} index={index} />
            ))}
          </section>

          {/* Row 2: Revenue & Lead Conversion Charts */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.14 }}
            className="grid gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-8">
              <RevenueChart data={MONTHLY_REVENUE_12M} />
            </div>
            <div className="lg:col-span-4">
              <ConversionChart data={LEAD_CONVERSION_DATA} />
            </div>
          </motion.section>

          {/* Row 3: Pipeline Summary & Recent Activities */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="grid gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-4">
              <PipelineSummary stages={PIPELINE_STAGES} />
            </div>
            <div className="lg:col-span-8">
              <RecentActivitiesTable activities={RECENT_ACTIVITIES} />
            </div>
          </motion.section>

          {/* Row 4: Follow-ups, Top Performers & AI Insights */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.26 }}
            className="grid gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-4">
              <UpcomingFollowUps initialItems={UPCOMING_FOLLOWUPS} />
            </div>
            <div className="lg:col-span-4">
              <TopPerformers performers={TOP_PERFORMERS} />
            </div>
            <div className="lg:col-span-4">
              <AiInsightsCard insights={AI_BUSINESS_INSIGHTS} />
            </div>
          </motion.section>
        </div>
      )}
    </div>
  );
}
