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
import type { LeadConversionPoint } from "@/types/dashboard";

export function ConversionChart({ data }: { data: LeadConversionPoint[] }) {
  const avgRate =
    data.length > 0
      ? (data.reduce((sum, item) => sum + item.rate, 0) / data.length).toFixed(1)
      : "0.0";

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col h-full">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-[#0F172A]">
          Lead Conversion
        </h2>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Monthly qualified leads vs converted · Avg{" "}
          <span className="font-semibold text-[#0F172A]">{avgRate}%</span>
        </p>
      </div>

      <div className="flex items-center gap-4 mb-3 text-xs text-[#64748B]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#CBD5E1]" />
          Total Leads
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#2563EB]" />
          Converted
        </span>
      </div>

      <div className="flex-1 min-h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, left: -16, bottom: 0 }} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#64748B" }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#64748B" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#FFFFFF",
                border: "1px solid #E2E8F0",
                borderRadius: "8px",
                boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                fontSize: "12px",
              }}
            />
            <Bar dataKey="leads" name="Total Leads" fill="#CBD5E1" radius={[4, 4, 0, 0]} maxBarSize={20} />
            <Bar dataKey="converted" name="Converted" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
