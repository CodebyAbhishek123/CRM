"use client";

import * as React from "react";
import { Loader2, Save, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { useAuth } from "@/components/providers/auth-provider";
import type { AppSettings, Profile, UserRole } from "@/types/crm";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ErrorState,
  LoadingState,
  SupabaseSetupCard,
} from "@/components/shared/states";

export default function AdminPage() {
  const configured = isSupabaseConfigured();
  const { isAdmin } = useAuth();

  const [profiles, setProfiles] = React.useState<Profile[]>([]);
  const [settings, setSettings] = React.useState<AppSettings>({
    id: 1,
    company_name: "NEXORA Enterprise",
    currency: "INR",
    fiscal_year_start: "April",
    default_lead_status: "New",
    auto_assign_leads: false,
    updated_at: "",
  });
  const [loading, setLoading] = React.useState(configured);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  const loadData = React.useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [pRes, sRes] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("app_settings").select("*").eq("id", 1).single(),
      ]);
      if (pRes.error) throw pRes.error;
      setProfiles((pRes.data ?? []) as Profile[]);
      if (sRes.data) setSettings(sRes.data as AppSettings);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const updateUserRole = async (userId: string, role: UserRole) => {
    const supabase = createClient();
    if (!supabase) return;
    setNotice(null);
    const { error: err } = await supabase.from("profiles").update({ role }).eq("id", userId);
    if (err) alert(err.message);
    else {
      setNotice("User role updated.");
      await loadData();
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;
    setSaving(true);
    setNotice(null);
    const { error: err } = await supabase
      .from("app_settings")
      .update({
        company_name: settings.company_name,
        currency: settings.currency,
        fiscal_year_start: settings.fiscal_year_start,
        default_lead_status: settings.default_lead_status,
        auto_assign_leads: settings.auto_assign_leads,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    setSaving(false);
    if (err) alert(err.message);
    else setNotice("Application settings saved.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Administration</h1>
          <p className="text-xs text-muted-foreground">
            User management, Admin & Sales Executive roles, and workspace settings.
          </p>
        </div>
        <Badge variant="info" className="w-fit gap-1">
          <ShieldCheck className="h-3.5 w-3.5" />
          RLS Enforced
        </Badge>
      </div>

      {notice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {!configured ? (
        <SupabaseSetupCard />
      ) : loading ? (
        <LoadingState label="Loading users and settings..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>
                {isAdmin
                  ? "Admins can update roles between Admin and Sales Executive."
                  : "Sign in as an Admin account to modify user roles (enforced by Supabase RLS)."}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Role</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {profiles.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.full_name}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{p.email}</TableCell>
                      <TableCell className="text-xs">{p.department || "Sales"}</TableCell>
                      <TableCell>
                        <Select
                          className="h-8 w-44 text-xs"
                          value={p.role}
                          disabled={!isAdmin}
                          onChange={(e) => updateUserRole(p.id, e.target.value as UserRole)}
                        >
                          <option value="sales_executive">Sales Executive</option>
                          <option value="admin">Admin</option>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                  {profiles.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-xs text-muted-foreground py-8">
                        No users found yet. Sign up to create your first profile.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Application Settings</CardTitle>
              <CardDescription>Workspace defaults for leads and currency</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={saveSettings} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Organization Name</Label>
                  <Input
                    value={settings.company_name}
                    onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
                    disabled={!isAdmin}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Base Currency</Label>
                  <Select
                    value={settings.currency}
                    onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                    disabled={!isAdmin}
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Fiscal Year Start</Label>
                  <Select
                    value={settings.fiscal_year_start}
                    onChange={(e) => setSettings({ ...settings, fiscal_year_start: e.target.value })}
                    disabled={!isAdmin}
                  >
                    <option value="April">April</option>
                    <option value="January">January</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Default Lead Status</Label>
                  <Select
                    value={settings.default_lead_status}
                    onChange={(e) => setSettings({ ...settings, default_lead_status: e.target.value })}
                    disabled={!isAdmin}
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Qualified">Qualified</option>
                  </Select>
                </div>
                <Button type="submit" className="w-full" disabled={saving || !isAdmin}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save Settings
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
