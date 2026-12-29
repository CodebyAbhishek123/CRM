"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Loader2, Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  companySchema,
  contactSchema,
  type CompanyFormValues,
  type ContactFormValues,
} from "@/lib/validators";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Company, Contact } from "@/types/crm";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  SupabaseSetupCard,
} from "@/components/shared/states";

export default function CompaniesPage() {
  const configured = isSupabaseConfigured();
  const [tab, setTab] = React.useState<"companies" | "contacts">("companies");
  const [companies, setCompanies] = React.useState<Company[]>([]);
  const [contacts, setContacts] = React.useState<Contact[]>([]);
  const [loading, setLoading] = React.useState(configured);
  const [error, setError] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");

  const [companyDialogOpen, setCompanyDialogOpen] = React.useState(false);
  const [editingCompany, setEditingCompany] = React.useState<Company | null>(null);

  const [contactDialogOpen, setContactDialogOpen] = React.useState(false);
  const [editingContact, setEditingContact] = React.useState<Contact | null>(null);

  const companyForm = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema) as never,
    defaultValues: { country: "India", annual_revenue: 0, employee_count: 0 },
  });

  const contactForm = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema) as never,
  });

  const loadData = React.useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [cRes, pRes] = await Promise.all([
        supabase.from("companies").select("*").order("created_at", { ascending: false }),
        supabase.from("contacts").select("*, company:companies(id,name)").order("created_at", { ascending: false }),
      ]);
      if (cRes.error) throw cRes.error;
      if (pRes.error) throw pRes.error;
      setCompanies((cRes.data ?? []) as Company[]);
      setContacts((pRes.data ?? []) as Contact[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load records.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredCompanies = companies.filter((c) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      (c.industry ?? "").toLowerCase().includes(q) ||
      (c.city ?? "").toLowerCase().includes(q)
    );
  });

  const filteredContacts = contacts.filter((c) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      `${c.first_name} ${c.last_name}`.toLowerCase().includes(q) ||
      (c.email ?? "").toLowerCase().includes(q) ||
      (c.company?.name ?? "").toLowerCase().includes(q)
    );
  });

  const saveCompany = async (values: CompanyFormValues) => {
    const supabase = createClient();
    if (!supabase) return;
    const payload = {
      ...values,
      email: values.email || null,
      industry: values.industry || null,
      website: values.website || null,
      phone: values.phone || null,
      city: values.city || null,
      state: values.state || null,
      country: values.country || "India",
      annual_revenue: Number(values.annual_revenue || 0),
      employee_count: Number(values.employee_count || 0),
      notes: values.notes || null,
      updated_at: new Date().toISOString(),
    };
    const res = editingCompany
      ? await supabase.from("companies").update(payload).eq("id", editingCompany.id)
      : await supabase.from("companies").insert(payload);
    if (res.error) {
      alert(res.error.message);
      return;
    }
    setCompanyDialogOpen(false);
    await loadData();
  };

  const saveContact = async (values: ContactFormValues) => {
    const supabase = createClient();
    if (!supabase) return;
    const payload = {
      ...values,
      email: values.email || null,
      phone: values.phone || null,
      job_title: values.job_title || null,
      company_id: values.company_id || null,
      notes: values.notes || null,
      updated_at: new Date().toISOString(),
    };
    const res = editingContact
      ? await supabase.from("contacts").update(payload).eq("id", editingContact.id)
      : await supabase.from("contacts").insert(payload);
    if (res.error) {
      alert(res.error.message);
      return;
    }
    setContactDialogOpen(false);
    await loadData();
  };

  const deleteCompany = async (c: Company) => {
    if (!confirm(`Delete company "${c.name}"?`)) return;
    const supabase = createClient();
    if (!supabase) return;
    const { error: err } = await supabase.from("companies").delete().eq("id", c.id);
    if (err) alert(err.message);
    else await loadData();
  };

  const deleteContact = async (c: Contact) => {
    if (!confirm(`Delete contact "${c.first_name} ${c.last_name}"?`)) return;
    const supabase = createClient();
    if (!supabase) return;
    const { error: err } = await supabase.from("contacts").delete().eq("id", c.id);
    if (err) alert(err.message);
    else await loadData();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Companies & Contacts</h1>
          <p className="text-xs text-muted-foreground">
            Manage B2B accounts, decision makers, customer history, and relationship notes.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-border bg-card p-1">
            <button
              type="button"
              onClick={() => setTab("companies")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                tab === "companies" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              <Building2 className="h-3.5 w-3.5" /> Companies ({companies.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("contacts")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                tab === "contacts" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              <Users className="h-3.5 w-3.5" /> Contacts ({contacts.length})
            </button>
          </div>
          {configured && (
            <Button
              onClick={() => {
                if (tab === "companies") {
                  setEditingCompany(null);
                  companyForm.reset({ name: "", industry: "", city: "", country: "India", annual_revenue: 0, employee_count: 0, notes: "" });
                  setCompanyDialogOpen(true);
                } else {
                  setEditingContact(null);
                  contactForm.reset({ first_name: "", last_name: "", email: "", phone: "", job_title: "", company_id: "", notes: "" });
                  setContactDialogOpen(true);
                }
              }}
            >
              <Plus className="h-4 w-4" />
              {tab === "companies" ? "New Company" : "New Contact"}
            </Button>
          )}
        </div>
      </div>

      {!configured ? (
        <SupabaseSetupCard />
      ) : (
        <>
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${tab}...`}
              className="pl-9"
            />
          </div>

          {loading ? (
            <LoadingState label={`Loading ${tab}...`} />
          ) : error ? (
            <ErrorState message={error} onRetry={loadData} />
          ) : tab === "companies" ? (
            filteredCompanies.length === 0 ? (
              <EmptyState title="No companies found" description="Add your first B2B account to track contacts and deals." />
            ) : (
              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Company</TableHead>
                      <TableHead>Industry</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                      <TableHead className="text-right">Employees</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCompanies.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell>
                          <div className="font-medium">{c.name}</div>
                          <div className="text-xs text-muted-foreground">{c.email || c.website || "—"}</div>
                        </TableCell>
                        <TableCell>{c.industry || "—"}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {[c.city, c.state, c.country].filter(Boolean).join(", ") || "—"}
                        </TableCell>
                        <TableCell className="text-right">{formatCurrency(c.annual_revenue)}</TableCell>
                        <TableCell className="text-right">{c.employee_count || "—"}</TableCell>
                        <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">{c.notes || "—"}</TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setEditingCompany(c);
                                companyForm.reset({
                                  name: c.name,
                                  industry: c.industry ?? "",
                                  website: c.website ?? "",
                                  phone: c.phone ?? "",
                                  email: c.email ?? "",
                                  city: c.city ?? "",
                                  state: c.state ?? "",
                                  country: c.country ?? "India",
                                  annual_revenue: c.annual_revenue ?? 0,
                                  employee_count: c.employee_count ?? 0,
                                  notes: c.notes ?? "",
                                });
                                setCompanyDialogOpen(true);
                              }}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => deleteCompany(c)}>
                              <Trash2 className="h-3.5 w-3.5 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )
          ) : filteredContacts.length === 0 ? (
            <EmptyState title="No contacts found" description="Add decision makers and customer contacts." />
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Job Title</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Email / Phone</TableHead>
                    <TableHead>Last Contacted</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredContacts.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.first_name} {p.last_name}</TableCell>
                      <TableCell>{p.job_title || "—"}</TableCell>
                      <TableCell>{p.company?.name || "—"}</TableCell>
                      <TableCell>
                        <div className="text-xs">{p.email || "—"}</div>
                        <div className="text-xs text-muted-foreground">{p.phone || ""}</div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDate(p.last_contacted_at)}</TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditingContact(p);
                              contactForm.reset({
                                first_name: p.first_name,
                                last_name: p.last_name,
                                email: p.email ?? "",
                                phone: p.phone ?? "",
                                job_title: p.job_title ?? "",
                                company_id: p.company_id ?? "",
                                notes: p.notes ?? "",
                              });
                              setContactDialogOpen(true);
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => deleteContact(p)}>
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </>
      )}

      {/* Company Dialog */}
      <Dialog
        open={companyDialogOpen}
        onOpenChange={setCompanyDialogOpen}
        title={editingCompany ? "Edit Company" : "New Company"}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={companyForm.handleSubmit(saveCompany)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Company Name *</Label>
              <Input {...companyForm.register("name")} />
            </div>
            <div className="space-y-1.5">
              <Label>Industry</Label>
              <Input {...companyForm.register("industry")} />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" {...companyForm.register("email")} />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input {...companyForm.register("phone")} />
            </div>
            <div className="space-y-1.5">
              <Label>Website</Label>
              <Input {...companyForm.register("website")} />
            </div>
            <div className="space-y-1.5">
              <Label>City</Label>
              <Input {...companyForm.register("city")} />
            </div>
            <div className="space-y-1.5">
              <Label>State</Label>
              <Input {...companyForm.register("state")} />
            </div>
            <div className="space-y-1.5">
              <Label>Annual Revenue</Label>
              <Input type="number" {...companyForm.register("annual_revenue")} />
            </div>
            <div className="space-y-1.5">
              <Label>Employees</Label>
              <Input type="number" {...companyForm.register("employee_count")} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Notes & History</Label>
              <Textarea {...companyForm.register("notes")} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setCompanyDialogOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={companyForm.formState.isSubmitting}>
              {companyForm.formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Company
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Contact Dialog */}
      <Dialog
        open={contactDialogOpen}
        onOpenChange={setContactDialogOpen}
        title={editingContact ? "Edit Contact" : "New Contact"}
      >
        <form onSubmit={contactForm.handleSubmit(saveContact)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>First Name *</Label>
              <Input {...contactForm.register("first_name")} />
            </div>
            <div className="space-y-1.5">
              <Label>Last Name *</Label>
              <Input {...contactForm.register("last_name")} />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" {...contactForm.register("email")} />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input {...contactForm.register("phone")} />
            </div>
            <div className="space-y-1.5">
              <Label>Job Title</Label>
              <Input {...contactForm.register("job_title")} />
            </div>
            <div className="space-y-1.5">
              <Label>Company</Label>
              <Select {...contactForm.register("company_id")}>
                <option value="">None</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Customer Notes</Label>
              <Textarea {...contactForm.register("notes")} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setContactDialogOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={contactForm.formState.isSubmitting}>
              {contactForm.formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Contact
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
