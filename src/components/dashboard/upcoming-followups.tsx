"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Check, Mail, Phone, Video } from "lucide-react";
import type { UpcomingFollowUp } from "@/types/dashboard";
import { cn } from "@/lib/utils";

const CHANNEL_ICON = {
  Call: Phone,
  Email: Mail,
  Meeting: Video,
};

const PRIORITY_DOT = {
  High: "bg-red-500",
  Medium: "bg-amber-500",
  Low: "bg-slate-400",
};

export function UpcomingFollowUps({
  initialItems,
}: {
  initialItems: UpcomingFollowUp[];
}) {
  const [items, setItems] = React.useState<UpcomingFollowUp[]>(initialItems);
  const remaining = items.filter((item) => !item.completed).length;

  const toggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col h-full">
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">
            Upcoming Follow-ups
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            {remaining} remaining scheduled actions
          </p>
        </div>
        <Link
          href="/follow-ups"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline shrink-0"
        >
          Manage
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <ul className="divide-y divide-[#E2E8F0] flex-1">
        {items.map((item) => {
          const Icon = CHANNEL_ICON[item.channel];
          return (
            <li key={item.id} className="flex items-start gap-3 py-3 first:pt-1 last:pb-1">
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                aria-label={`Mark "${item.title}" as ${item.completed ? "incomplete" : "complete"}`}
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer",
                  item.completed
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-slate-300 bg-white hover:border-[#2563EB]"
                )}
              >
                {item.completed && <Check className="h-3 w-3" />}
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={cn(
                      "text-[13px] font-medium truncate",
                      item.completed
                        ? "line-through text-slate-400"
                        : "text-[#0F172A]"
                    )}
                  >
                    {item.title}
                  </p>
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full shrink-0",
                      PRIORITY_DOT[item.priority]
                    )}
                    title={`${item.priority} priority`}
                  />
                </div>
                <p className="mt-0.5 text-xs text-[#64748B] truncate">
                  {item.company} · {item.contact}
                </p>
                <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#64748B]">
                  <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-700">
                    <Icon className="h-3 w-3" />
                    {item.channel}
                  </span>
                  <span>{item.dueLabel}</span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
