"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ActivityBadgeStatus, RecentActivityItem } from "@/types/dashboard";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<ActivityBadgeStatus, string> = {
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  Scheduled: "bg-blue-50 text-[#2563EB] border-blue-200/80",
  "In Progress": "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  Pending: "bg-amber-50 text-amber-700 border-amber-200/80",
};

export function RecentActivitiesTable({
  activities,
}: {
  activities: RecentActivityItem[];
}) {
  const [filter, setFilter] = React.useState<string>("All");
  const filtered =
    filter === "All"
      ? activities
      : activities.filter((item) => item.type === filter);

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden flex flex-col h-full">
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">
            Recent Activities
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Latest calls, meetings, emails, and pipeline updates
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex flex-wrap gap-1">
            {["All", "Call", "Meeting", "Email", "Deal"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                  filter === tab
                    ? "bg-[#2563EB] text-white"
                    : "bg-[#F8FAFC] text-[#64748B] hover:text-[#0F172A]"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
          <Link
            href="/activities"
            className="hidden sm:inline-flex items-center gap-1 ml-2 text-xs font-medium text-[#2563EB] hover:underline shrink-0"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto flex-1">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center text-xs text-[#64748B]">
            No activities match the &ldquo;{filter}&rdquo; filter.
          </div>
        ) : (
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  Activity
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  Owner
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  When
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-[#F8FAFC]/80 transition-colors"
                >
                  <td className="px-6 py-3.5">
                    <p className="text-[13px] font-medium text-[#0F172A]">
                      {item.subject}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {item.account} · {item.contact}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      {item.type}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-700">
                        {item.ownerInitials}
                      </span>
                      <span className="text-xs text-[#0F172A] whitespace-nowrap">
                        {item.owner}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
                        STATUS_STYLES[item.status]
                      )}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right text-xs text-[#64748B] whitespace-nowrap">
                    {item.timestamp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
