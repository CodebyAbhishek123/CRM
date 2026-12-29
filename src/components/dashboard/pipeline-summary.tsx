"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PipelineStageSummary } from "@/types/dashboard";

function formatValue(val: number): string {
  return `₹${(val / 100000).toFixed(1)}L`;
}

export function PipelineSummary({ stages }: { stages: PipelineStageSummary[] }) {
  const totalValue = stages.reduce((sum, s) => sum + s.value, 0);
  const totalDeals = stages.reduce((sum, s) => sum + s.deals, 0);

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col h-full">
      <div className="flex items-start justify-between gap-2 mb-5">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">
            Sales Pipeline Summary
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            {totalDeals} deals ·{" "}
            <span className="font-semibold text-[#0F172A]">
              {formatValue(totalValue)}
            </span>{" "}
            total value
          </p>
        </div>
        <Link
          href="/pipeline"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline shrink-0"
        >
          View board
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="space-y-4 flex-1">
        {stages.map((item) => (
          <div key={item.stage} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-medium text-[#0F172A] truncate">
                  {item.stage}
                </span>
                <span className="text-[#64748B] shrink-0">
                  ({item.deals})
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 tabular-nums">
                <span className="font-semibold text-[#0F172A]">
                  {formatValue(item.value)}
                </span>
                <span className="w-8 text-right text-[11px] text-[#64748B]">
                  {item.share}%
                </span>
              </div>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${item.share}%`,
                  backgroundColor: item.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
