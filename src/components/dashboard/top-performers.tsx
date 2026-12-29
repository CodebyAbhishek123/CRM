"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { TopPerformer } from "@/types/dashboard";

function formatRevenue(val: number): string {
  return `₹${(val / 100000).toFixed(1)}L`;
}

export function TopPerformers({ performers }: { performers: TopPerformer[] }) {
  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col h-full">
      <div className="flex items-start justify-between gap-2 mb-5">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">
            Top-Performing Sales Team
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Quarterly closed revenue & quota attainment
          </p>
        </div>
        <Link
          href="/team-performance"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline shrink-0"
        >
          Details
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="space-y-4 flex-1">
        {performers.map((rep, idx) => (
          <div key={rep.id} className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-[#0F172A] border border-[#E2E8F0]">
                  {rep.initials}
                  {idx === 0 && (
                    <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#0F172A] truncate">
                    {rep.name}
                  </p>
                  <p className="text-[11px] text-[#64748B] truncate">
                    {rep.dealsClosed} deals closed
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0 tabular-nums">
                <p className="text-[13px] font-semibold text-[#0F172A]">
                  {formatRevenue(rep.revenue)}
                </p>
                <p
                  className={`text-[11px] font-medium ${
                    rep.attainment >= 100
                      ? "text-emerald-600"
                      : "text-[#64748B]"
                  }`}
                >
                  {rep.attainment}% of quota
                </p>
              </div>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  rep.attainment >= 100 ? "bg-emerald-500" : "bg-[#2563EB]"
                }`}
                style={{ width: `${Math.min(100, rep.attainment)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
