"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { SIDEBAR_NAV_GROUPS } from "@/data/navigation";
import { cn } from "@/lib/utils";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarContent({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Primary navigation">
      {SIDEBAR_NAV_GROUPS.map((group) => (
        <div key={group.title} className="space-y-1">
          {!collapsed ? (
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {group.title}
            </p>
          ) : (
            <div className="mx-auto my-2 h-px w-6 bg-slate-800" />
          )}
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "group flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                    isActive
                      ? "bg-[#2563EB] text-white shadow-xs"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white",
                    collapsed && "justify-center px-2"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      isActive
                        ? "text-white"
                        : "text-slate-400 group-hover:text-white"
                    )}
                  />
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge && (
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums",
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-slate-800 text-slate-300"
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function BrandLogo({ collapsed }: { collapsed: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white font-bold text-sm shadow-xs">
        N
      </div>
      {!collapsed && (
        <div className="leading-tight min-w-0">
          <span className="block text-sm font-semibold tracking-tight text-white">
            NEXORA
          </span>
          <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Enterprise CRM
          </span>
        </div>
      )}
    </Link>
  );
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      {/* Desktop fixed/collapsible dark navy sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col shrink-0 sticky top-0 h-screen bg-[#111827] border-r border-slate-800 transition-all duration-200 select-none",
          collapsed ? "w-[72px]" : "w-[256px]"
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b border-slate-800 px-4",
            collapsed ? "justify-center px-2" : "justify-between"
          )}
        >
          <BrandLogo collapsed={collapsed} />
        </div>

        <SidebarContent collapsed={collapsed} />

        <div className="border-t border-slate-800 p-3 space-y-2">
          {!collapsed && (
            <div className="rounded-lg bg-slate-800/70 px-3 py-2.5 border border-slate-700/60">
              <p className="text-[11px] font-medium text-slate-200">
                Data Mode: Illustrative
              </p>
              <p className="mt-0.5 text-[10px] text-slate-400 leading-relaxed">
                Supabase schema ready for Phase 2 integration.
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
              onClick={onCloseMobile}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-10 flex w-[264px] flex-col bg-[#111827] border-r border-slate-800 shadow-2xl"
            >
              <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
                <BrandLogo collapsed={false} />
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <SidebarContent collapsed={false} onNavigate={onCloseMobile} />
              <div className="border-t border-slate-800 p-3">
                <div className="rounded-lg bg-slate-800/70 px-3 py-2.5 border border-slate-700/60">
                  <p className="text-[11px] font-medium text-slate-200">
                    Data Mode: Illustrative
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Supabase integration ready.
                  </p>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
