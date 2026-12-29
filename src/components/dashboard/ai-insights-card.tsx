"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import type { AiBusinessInsight } from "@/types/dashboard";
import { cn } from "@/lib/utils";

const TAG_STYLES = {
  Opportunity: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  Risk: "bg-amber-50 text-amber-700 border-amber-200/80",
  Efficiency: "bg-blue-50 text-[#2563EB] border-blue-200/80",
};

export function AiInsightsCard({
  insights,
}: {
  insights: AiBusinessInsight[];
}) {
  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col h-full">
      <div className="flex items-start justify-between gap-2 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              AI Business Insights
            </h2>
            <p className="text-[11px] text-[#64748B]">
              Illustrative recommendations for pipeline focus
            </p>
          </div>
        </div>
        <Link
          href="/ai-insights"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline shrink-0"
        >
          Explore
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="space-y-3 flex-1">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 transition-colors hover:border-slate-300"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span
                className={cn(
                  "inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                  TAG_STYLES[insight.tag]
                )}
              >
                {insight.tag}
              </span>
              <span className="text-[11px] font-semibold text-[#0F172A]">
                {insight.impact}
              </span>
            </div>
            <p className="text-[13px] font-semibold text-[#0F172A]">
              {insight.title}
            </p>
            <p className="mt-1 text-xs text-[#64748B] leading-relaxed">
              {insight.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
