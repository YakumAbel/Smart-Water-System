"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import { getCurrentTenant, getInvoices } from "@/lib/resources";
import type { Invoice, Tenant } from "@/types/resources";
import Link from "next/link";

const PAGE_SIZE = 10;

const invoiceStatusOptions = [
  { label: "Issued", value: "ISSUED" },
  { label: "Cancelled", value: "CANCELLED" },
];

export default function TenantInvoicesPage() {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadInvoices() {
    try {
      setIsLoading(true);
      setError("");

      let currentTenant = tenant;

      if (!currentTenant) {
        currentTenant = await getCurrentTenant();
        setTenant(currentTenant);
      }

      const data = await getInvoices({
        tenant: currentTenant.id,
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        status: status || undefined,
      });

      setInvoices(data.results);
      setCount(data.count);
    } catch {
      setError("Failed to load invoices.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadInvoices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, status]);

  function handleSearchChange(value: string) {
    setPage(1);
    setSearch(value);
  }

  function handleStatusChange(value: string) {
    setPage(1);
    setStatus(value);
  }

  return (
    <ProtectedRoute allowedRoles={["TENANT"]}>
      <DashboardShell
        title="My Invoices"
        subtitle={tenant ? `Invoices for ${tenant.full_name}` : "View invoices"}
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            Invoice History
          </h3>
          <p className="text-sm text-slate-500">Total invoices: {count}</p>
        </div>

        <ResourceToolbar
          searchValue={search}
          statusValue={status}
          statusOptions={invoiceStatusOptions}
          searchPlaceholder="Search invoices..."
          onSearchChange={handleSearchChange}
          onStatusChange={handleStatusChange}
          onRefresh={loadInvoices}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading invoices...</p>
        ) : invoices.length === 0 ? (
          <EmptyState
            title="No invoices found"
            description="Try changing your search or status filter."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Invoice #</th>
                    <th className="px-4 py-3">Period</th>
                    <th className="px-4 py-3">Meter</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Paid</th>
                    <th className="px-4 py-3">Balance</th>
                    <th className="px-4 py-3">Due Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {invoices.map((invoice) => (
                    <tr key={invoice.id} className="border-t border-slate-200">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {invoice.invoice_number || `INV-${invoice.id}`}
                      </td>
                      <td className="px-4 py-3">
                        {invoice.billing_period_name}
                      </td>
                      <td className="px-4 py-3">{invoice.meter_number}</td>
                      <td className="px-4 py-3">K{invoice.total_amount}</td>
                      <td className="px-4 py-3">K{invoice.amount_paid}</td>
                      <td className="px-4 py-3">K{invoice.balance}</td>
                      <td className="px-4 py-3">{invoice.due_date}</td>
                      <td className="px-4 py-3">{invoice.status}</td>
                      <td className="px-4 py-3">
  <Link
    href={`/dashboard/tenant/invoices/${invoice.id}`}
    className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
  >
    View
  </Link>
</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              count={count}
              page={page}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </div>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}
