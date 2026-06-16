"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import { getCurrentTenant, getPayments } from "@/lib/resources";
import type { Payment, Tenant } from "@/types/resources";
import Link from "next/link";

const PAGE_SIZE = 10;

const paymentStatusOptions = [
  { label: "Pending", value: "PENDING" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Failed", value: "FAILED" },
  { label: "Cancelled", value: "CANCELLED" },
];

export default function TenantPaymentsPage() {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadPayments() {
    try {
      setIsLoading(true);
      setError("");

      let currentTenant = tenant;

      if (!currentTenant) {
        currentTenant = await getCurrentTenant();
        setTenant(currentTenant);
      }

      const data = await getPayments({
        tenant: currentTenant.id,
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        status: status || undefined,
      });

      setPayments(data.results);
      setCount(data.count);
    } catch {
      setError("Failed to load payments.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadPayments();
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
        title="My Payments"
        subtitle={tenant ? `Payments for ${tenant.full_name}` : "Payment history"}
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            Payment History
          </h3>
          <p className="text-sm text-slate-500">Total payments: {count}</p>
        </div>

        <ResourceToolbar
          searchValue={search}
          statusValue={status}
          statusOptions={paymentStatusOptions}
          searchPlaceholder="Search payments..."
          onSearchChange={handleSearchChange}
          onStatusChange={handleStatusChange}
          onRefresh={loadPayments}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading payments...</p>
        ) : payments.length === 0 ? (
          <EmptyState
            title="No payments found"
            description="Try changing your search or status filter."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id} className="border-t border-slate-200">
                      <td className="px-4 py-3">{payment.payment_type}</td>
                      <td className="px-4 py-3">{payment.payment_method}</td>
                      <td className="px-4 py-3">K{payment.amount}</td>
                      <td className="px-4 py-3">{payment.reference || "-"}</td>
                      <td className="px-4 py-3">{payment.status}</td>
                      <td className="px-4 py-3">
                        {new Date(payment.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
  <Link
    href={`/dashboard/tenant/payments/${payment.id}`}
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