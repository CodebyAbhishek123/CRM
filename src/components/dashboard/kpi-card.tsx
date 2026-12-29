"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Users,
  Wallet,
} from "lucide-react";
import type { DashboardKpi } from "@/types/dashboard";
import { cn } from "@/lib/utils";

const ICON_MAP = {
  users: Users,
  "check-circle": CheckCircle2,
  wallet: Wallet,
  clock: Clock,
};

const ICON_STYLE_MAP = {
  users: "bg-blue-50 text-[#2563EB]",
  "check-circle": "bg-emerald-50 text-emerald-600",
  wallet: "bg-indigo-50 text-indigo-600",
  clock: "bg-amber-50 text-amber-600",
};

export function KpiCard({
  kpi,
  index,
}: {
  kpi: DashboardKpi;
  index: number;
}) {
  const Icon = ICON_MAP[kpi.icon];
  const isPositive = kpi.trend === "up";
  const isFollowUpReduction = kpi.id === "pending-followups" && kpi.trend === "down";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="group rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-200 hover:border-slate-300 hover:shadow-[0_4px_12px_rgba(15,23,42,0.06)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2">
          <p className="text-[13px] font-medium text-[#64748B]">{kpi.label}</p>
          <p className="text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums">
            {kpi.value}
          </p>
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105",
            ICON_STYLE_MAP[kpi.icon]
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs">
        <span
          className={cn(
            "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-semibold",
            isPositive || isFollowUpReduction
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-700"
          )}
        >
          {kpi.trend === "up" ? (
            <ArrowUpRight className="h-3.5 w-3.5" />
          ) : (
            <ArrowDownRight className="h-3.5 w-3.5" />
          )}
          {kpi.change}
        </span>
        <span className="text-[#64748B] truncate">{kpi.changeLabel}</span>
      </div>
    </motion.div>
  );
}
