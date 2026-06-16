"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import { getBills, getCurrentTenant } from "@/lib/resources";
import type { Bill, Tenant } from "@/types/resources";
import Link from "next/link";
import { payBill } from "@/lib/resources";

const PAGE_SIZE = 10;

const billStatusOptions = [
  { label: "Unpaid", value: "UNPAID" },
  { label: "Partially Paid", value: "PARTIALLY_PAID" },
  { label: "Paid", value: "PAID" },
  { label: "Overdue", value: "OVERDUE" },
  { label: "Cancelled", value: "CANCELLED" },
];

export default function TenantBillsPage() {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [bills, setBills] = useState<Bill[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
async function handlePayBill(
  billId: number
) {
  try {
    const result =
      await payBill(billId);

    if (result.status === "PAID") {
      alert(
        "Bill paid successfully from wallet."
      );

      loadBills();
      return;
    }

    if (
      result.status ===
      "PAYMENT_REQUIRED"
    ) {
      window.location.href =
        result.payment_url;

      return;
    }
  } catch {
    alert(
      "Failed to process payment."
    );
  }
}
  async function loadBills() {
    try {
      setIsLoading(true);
      setError("");

      let currentTenant = tenant;

      if (!currentTenant) {
        currentTenant = await getCurrentTenant();
        setTenant(currentTenant);
      }

      const data = await getBills({
        tenant: currentTenant.id,
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        status: status || undefined,
      });

      setBills(data.results);
      setCount(data.count);
    } catch {
      setError("Failed to load bills.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadBills();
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
        title="My Bills"
        subtitle={tenant ? `Bills for ${tenant.full_name}` : "View your bills"}
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            Billing History
          </h3>
          <p className="text-sm text-slate-500">Total bills: {count}</p>
        </div>

        <ResourceToolbar
          searchValue={search}
          statusValue={status}
          statusOptions={billStatusOptions}
          searchPlaceholder="Search bills..."
          onSearchChange={handleSearchChange}
          onStatusChange={handleStatusChange}
          onRefresh={loadBills}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading bills...</p>
        ) : bills.length === 0 ? (
          <EmptyState
            title="No bills found"
            description="Try changing your search or status filter."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Period</th>
                    <th className="px-4 py-3">Meter</th>
                    <th className="px-4 py-3">Consumption</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Paid</th>
                    <th className="px-4 py-3">Balance</th>
                    <th className="px-4 py-3">Due Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {bills.map((bill) => (
                    <tr key={bill.id} className="border-t border-slate-200">
                      <td className="px-4 py-3">{bill.billing_period_name}</td>
                      <td className="px-4 py-3">{bill.meter_number}</td>
                      <td className="px-4 py-3">{bill.consumption} m³</td>
                      <td className="px-4 py-3">K{bill.total_amount}</td>
                      <td className="px-4 py-3">K{bill.amount_paid}</td>
                      <td className="px-4 py-3">K{bill.balance}</td>
                      <td className="px-4 py-3">{bill.due_date}</td>
                      <td className="px-4 py-3">{bill.status}</td>
<td className="px-4 py-3">
  <div className="flex gap-2">
    <Link
      href={`/dashboard/tenant/bills/${bill.id}`}
      className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
    >
      View
    </Link>

    {bill.status !== "PAID" &&
      Number(bill.balance) > 0 && (
        <button
          onClick={() => handlePayBill(bill.id)}
          className="rounded-md bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700"
        >
          Pay
        </button>
      )}
  </div>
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