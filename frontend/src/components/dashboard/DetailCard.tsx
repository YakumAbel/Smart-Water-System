import { ReactNode } from "react";

interface DetailCardProps {
  title: string;
  children: ReactNode;
}

interface DetailRowProps {
  label: string;
  value: ReactNode;
}

export function DetailCard({ title, children }: DetailCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold text-slate-900">{title}</h3>

      <div className="divide-y divide-slate-100">{children}</div>
    </div>
  );
}

export function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className="text-sm font-semibold text-slate-900">{value || "-"}</dd>
    </div>
  );
}