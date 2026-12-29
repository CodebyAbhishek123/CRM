"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
  X,
} from "lucide-react";
import { ROUTE_BREADCRUMBS } from "@/data/navigation";
import { GLOBAL_SEARCH_INDEX, INITIAL_NOTIFICATIONS } from "@/data/dashboard-mock";
import type { AppNotification } from "@/types/dashboard";
import { useAuth } from "@/components/providers/auth-provider";
import { getInitials } from "@/lib/utils";

interface TopbarProps {
  onOpenMobile: () => void;
}

export function Topbar({ onOpenMobile }: TopbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, signOut } = useAuth();

  const breadcrumb = ROUTE_BREADCRUMBS[pathname] ?? {
    section: "Workspace",
    page: "Overview",
  };

  const [query, setQuery] = React.useState("");
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [profileOpen, setProfileOpen] = React.useState(false);
  const [notifications, setNotifications] = React.useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS
  );

  const searchRef = React.useRef<HTMLDivElement>(null);
  const notifRef = React.useRef<HTMLDivElement>(null);
  const profileRef = React.useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOBAL_SEARCH_INDEX.slice(0, 6);
    return GLOBAL_SEARCH_INDEX.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [query]);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const displayName =
    profile?.full_name || user?.email?.split("@")[0] || "Abhishek Sharma";
  const displayEmail = user?.email || "abhishek@nexoracrm.demo";
  const displayRole = profile?.role === "admin" ? "Admin" : "VP of Sales";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      {/* Left: Mobile toggle + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground md:hidden cursor-pointer"
        >
          <Menu className="h-4 w-4" />
        </button>

        <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-sm min-w-0">
          <span className="text-muted-foreground truncate">{breadcrumb.section}</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span className="font-semibold text-foreground truncate">{breadcrumb.page}</span>
        </nav>
      </div>

      {/* Center/Right: Global Search + Notifications + Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3 flex-1 justify-end max-w-2xl">
        {/* Global Search */}
        <div ref={searchRef} className="relative flex-1 max-w-xs sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search leads, accounts, pages..."
            aria-label="Global search"
            className="h-9 w-full rounded-lg border border-border bg-[#F8FAFC] pl-9 pr-8 text-sm text-foreground placeholder:text-slate-400 transition-colors focus:bg-white focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.14 }}
                className="absolute left-0 right-0 mt-2 overflow-hidden rounded-xl border border-border bg-white shadow-lg z-50"
              >
                <div className="border-b border-border px-3 py-2 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {query.trim() ? "Matching Results" : "Quick Navigation"}
                  </span>
                  <span className="text-[10px] text-slate-400">ESC to close</span>
                </div>
                {searchResults.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-muted-foreground">
                    No results found for &ldquo;{query}&rdquo;
                  </p>
                ) : (
                  <ul className="max-h-72 overflow-y-auto py-1">
                    {searchResults.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            setQuery("");
                            router.push(item.href);
                          }}
                          className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-foreground truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {item.subtitle}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                            {item.category}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-white text-slate-600 hover:bg-[#F8FAFC] hover:text-foreground transition-colors cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.14 }}
                className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-border bg-white shadow-lg z-50"
              >
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      Notifications
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {unreadCount > 0
                        ? `${unreadCount} unread updates`
                        : "You're all caught up"}
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2563EB] hover:underline cursor-pointer"
                    >
                      <Check className="h-3 w-3" />
                      Mark all read
                    </button>
                  )}
                </div>
                <ul className="divide-y divide-border max-h-80 overflow-y-auto">
                  {notifications.map((n) => (
                    <li
                      key={n.id}
                      onClick={() =>
                        setNotifications((prev) =>
                          prev.map((item) =>
                            item.id === n.id ? { ...item, read: true } : item
                          )
                        )
                      }
                      className={`px-4 py-3 hover:bg-[#F8FAFC] transition-colors cursor-pointer ${
                        !n.read ? "bg-blue-50/40" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium text-foreground">
                          {n.title}
                        </p>
                        {!n.read && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#2563EB]" />
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted-foreground leading-snug">
                        {n.description}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-400">{n.time}</p>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile Menu */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            aria-label="Open profile menu"
            className="flex items-center gap-2.5 rounded-lg border border-border bg-white py-1 pl-1 pr-2.5 hover:bg-[#F8FAFC] transition-colors cursor-pointer"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#2563EB] text-xs font-semibold text-white">
              {getInitials(displayName)}
            </div>
            <div className="hidden lg:block text-left leading-tight">
              <p className="text-xs font-semibold text-foreground max-w-[120px] truncate">
                {displayName}
              </p>
              <p className="text-[10px] text-muted-foreground">{displayRole}</p>
            </div>
            <ChevronDown className="hidden lg:block h-3.5 w-3.5 text-slate-400" />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.14 }}
                className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-white shadow-lg z-50"
              >
                <div className="border-b border-border px-4 py-3">
                  <p className="text-xs font-semibold text-foreground truncate">
                    {displayName}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {displayEmail}
                  </p>
                </div>
                <div className="p-1.5 space-y-0.5">
                  <Link
                    href="/team"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-[#F8FAFC]"
                  >
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    My Profile & Team
                  </Link>
                  <Link
                    href="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-[#F8FAFC]"
                  >
                    <Settings className="h-3.5 w-3.5 text-slate-400" />
                    Workspace Settings
                  </Link>
                </div>
                <div className="border-t border-border p-1.5">
                  {user ? (
                    <button
                      type="button"
                      onClick={async () => {
                        setProfileOpen(false);
                        await signOut();
                        router.push("/login");
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </button>
                  ) : (
                    <Link
                      href="/login"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#2563EB] hover:bg-blue-50"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign in
                    </Link>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
