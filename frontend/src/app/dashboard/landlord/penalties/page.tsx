"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import {
  applyOverduePenalties,
  getCurrentLandlord,
  getPenalties,
} from "@/lib/resources";
import type { Landlord, Penalty } from "@/types/resources";

const PAGE_SIZE = 10;

export default function LandlordPenaltiesPage() {
  const [landlord, setLandlord] = useState<Landlord | null>(null);
  const [penalties, setPenalties] = useState<Penalty[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadPenalties() {
    try {
      setIsLoading(true);
      setError("");

      let currentLandlord = landlord;

      if (!currentLandlord) {
        currentLandlord = await getCurrentLandlord();
        setLandlord(currentLandlord);
      }

      const data = await getPenalties({
        landlord: currentLandlord.id,
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
      });

      setPenalties(data.results);
      setCount(data.count);
    } catch {
      setError("Failed to load penalties.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadPenalties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  function handleSearchChange(value: string) {
    setPage(1);
    setSearch(value);
  }

  async function handleApplyOverduePenalties() {
    const confirmed = window.confirm(
      "Apply overdue penalties now? This may create penalties for overdue bills according to active penalty rules."
    );

    if (!confirmed) return;

    try {
      setIsApplying(true);
      setError("");
      setSuccess("");

      await applyOverduePenalties();

      setSuccess("Overdue penalties applied successfully.");
      await loadPenalties();
    } catch (error: any) {
      const message =
        error?.response?.data?.detail ||
        error?.response?.data?.error ||
        "Failed to apply overdue penalties.";

      setError(message);
    } finally {
      setIsApplying(false);
    }
  }

  return (
    <ProtectedRoute allowedRoles={["LANDLORD"]}>
      <DashboardShell
        title="Penalties"
        subtitle={
          landlord
            ? `Applied penalties for ${landlord.business_name}`
            : "View applied bill penalties"
        }
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Applied Penalties
              </h3>
              <p className="text-sm text-slate-500">
                Total penalties: {count}
              </p>
            </div>

            <button
              type="button"
              onClick={handleApplyOverduePenalties}
              disabled={isApplying}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isApplying ? "Applying..." : "Apply Overdue Penalties"}
            </button>
          </div>
        </div>

        <ResourceToolbar
          searchValue={search}
          searchPlaceholder="Search penalties..."
          onSearchChange={handleSearchChange}
          onRefresh={loadPenalties}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading penalties...</p>
        ) : penalties.length === 0 ? (
          <EmptyState
            title="No penalties found"
            description="Applied penalties will appear here."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Tenant</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Bill ID</th>
                    <th className="px-4 py-3">Bill Status</th>
                    <th className="px-4 py-3">Rule</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Applied</th>
                  </tr>
                </thead>

                <tbody>
                  {penalties.map((penalty) => (
                    <tr
                      key={penalty.id}
                      className="border-t border-slate-200"
                    >
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {penalty.tenant_name}
                      </td>
                      <td className="px-4 py-3">{penalty.tenant_phone}</td>
                      <td className="px-4 py-3">{penalty.bill}</td>
                      <td className="px-4 py-3">{penalty.bill_status}</td>
                      <td className="px-4 py-3">{penalty.rule_name}</td>
                      <td className="px-4 py-3">K{penalty.amount}</td>
                      <td className="px-4 py-3">
                        {penalty.description || "-"}
                      </td>
                      <td className="px-4 py-3">
                        {new Date(penalty.applied_at).toLocaleDateString()}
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