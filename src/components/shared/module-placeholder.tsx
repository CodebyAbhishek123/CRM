import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";

interface ModulePlaceholderProps {
  section: string;
  title: string;
  description: string;
  phaseLabel?: string;
}

export function ModulePlaceholder({
  section,
  title,
  description,
  phaseLabel = "Scheduled for Next Phase",
}: ModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          {section}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          {title}
        </h1>
        <p className="text-sm text-[#64748B]">{description}</p>
      </div>

      <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
          <Layers className="h-6 w-6" />
        </div>
        <div className="mt-4 inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-0.5 text-[11px] font-semibold text-[#2563EB]">
          {phaseLabel}
        </div>
        <h2 className="mt-3 text-base font-semibold text-[#0F172A]">
          {title} module ready for implementation
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-xs text-[#64748B] leading-relaxed">
          This route is wired into the NEXORA CRM navigation shell and prepared for
          upcoming development phases and Supabase PostgreSQL integration.
        </p>
        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-xs font-medium text-white shadow-xs hover:bg-[#1D4ED8] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
