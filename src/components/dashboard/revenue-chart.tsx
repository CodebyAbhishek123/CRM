"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthlyRevenuePoint } from "@/types/dashboard";

function formatCompactINR(value: number): string {
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }
  return `₹${value.toLocaleString("en-IN")}`;
}

export function RevenueChart({ data }: { data: MonthlyRevenuePoint[] }) {
  const [range, setRange] = React.useState<"6M" | "12M">("12M");
  const visibleData = range === "6M" ? data.slice(-6) : data;

  const totalRevenue = visibleData.reduce((sum, d) => sum + d.revenue, 0);
  const totalTarget = visibleData.reduce((sum, d) => sum + d.target, 0);
  const attainment = totalTarget > 0 ? Math.round((totalRevenue / totalTarget) * 100) : 0;

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col h-full">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-5">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">
            Monthly Revenue
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Actual revenue vs target ·{" "}
            <span className="font-medium text-[#0F172A]">
              {formatCompactINR(totalRevenue)}
            </span>{" "}
            ({attainment}% of target)
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 self-start">
          {(["6M", "12M"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRange(item)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                range === item
                  ? "bg-white text-[#0F172A] shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={visibleData} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
            <defs>
              <linearGradient id="nexoraRevenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.14} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
              </linearGradient>
            </defs>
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
              tickFormatter={(v) => `₹${(Number(v) / 100000).toFixed(0)}L`}
            />
            <Tooltip
              formatter={(value, name) => [
                formatCompactINR(Number(value)),
                name === "revenue" ? "Actual Revenue" : "Target",
              ]}
              contentStyle={{
                backgroundColor: "#FFFFFF",
                border: "1px solid #E2E8F0",
                borderRadius: "8px",
                boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                fontSize: "12px",
              }}
            />
            <Area
              type="monotone"
              dataKey="target"
              stroke="#94A3B8"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              fill="transparent"
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#2563EB"
              strokeWidth={2.25}
              fill="url(#nexoraRevenueFill)"
              activeDot={{ r: 5, fill: "#2563EB", stroke: "#FFFFFF", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
