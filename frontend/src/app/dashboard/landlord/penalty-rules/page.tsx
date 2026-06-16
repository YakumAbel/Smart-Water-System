"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import {
  deletePenaltyRule,
  getCurrentLandlord,
  getPenaltyRules,
} from "@/lib/resources";
import type { Landlord, PenaltyRule } from "@/types/resources";

const PAGE_SIZE = 10;

const penaltyTypeOptions = [
  { label: "Fixed Amount", value: "FIXED" },
  { label: "Percentage", value: "PERCENTAGE" },
];

export default function LandlordPenaltyRulesPage() {
  const [landlord, setLandlord] = useState<Landlord | null>(null);
  const [rules, setRules] = useState<PenaltyRule[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [penaltyType, setPenaltyType] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadPenaltyRules() {
    try {
      setIsLoading(true);
      setError("");

      let currentLandlord = landlord;

      if (!currentLandlord) {
        currentLandlord = await getCurrentLandlord();
        setLandlord(currentLandlord);
      }

      const data = await getPenaltyRules({
        landlord: currentLandlord.id,
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        penalty_type: penaltyType || undefined,
      });

      setRules(data.results);
      setCount(data.count);
    } catch {
      setError("Failed to load penalty rules.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadPenaltyRules();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, penaltyType]);

  function handleSearchChange(value: string) {
    setPage(1);
    setSearch(value);
  }

  function handlePenaltyTypeChange(value: string) {
    setPage(1);
    setPenaltyType(value);
  }

  async function handleDeleteRule(ruleId: number) {
    const confirmed = window.confirm(
      "Delete this penalty rule? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setError("");
      await deletePenaltyRule(ruleId);
      await loadPenaltyRules();
    } catch (error: any) {
      const message =
        error?.response?.data?.detail || "Failed to delete penalty rule.";

      setError(message);
    }
  }

  return (
    <ProtectedRoute allowedRoles={["LANDLORD"]}>
      <DashboardShell
        title="Penalty Rules"
        subtitle={
          landlord
            ? `Penalty configuration for ${landlord.business_name}`
            : "Configure overdue bill penalties"
        }
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Penalty Rule Configuration
              </h3>
              <p className="text-sm text-slate-500">
                Total penalty rules: {count}
              </p>
            </div>

            <Link
              href="/dashboard/landlord/penalty-rules/new"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Add Rule
            </Link>
          </div>
        </div>

        <ResourceToolbar
          searchValue={search}
          statusValue={penaltyType}
          statusOptions={penaltyTypeOptions}
          searchPlaceholder="Search penalty rules..."
          onSearchChange={handleSearchChange}
          onStatusChange={handlePenaltyTypeChange}
          onRefresh={loadPenaltyRules}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading penalty rules...</p>
        ) : rules.length === 0 ? (
          <EmptyState
            title="No penalty rules found"
            description="Penalty rules will appear here after they are configured."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Rule Name</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Fixed Amount</th>
                    <th className="px-4 py-3">Percentage</th>
                    <th className="px-4 py-3">Grace Days</th>
                    <th className="px-4 py-3">Recurring</th>
                    <th className="px-4 py-3">Recurrence Days</th>
                    <th className="px-4 py-3">Active</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {rules.map((rule) => (
                    <tr key={rule.id} className="border-t border-slate-200">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {rule.name}
                      </td>
                      <td className="px-4 py-3">{rule.penalty_type}</td>
                      <td className="px-4 py-3">K{rule.fixed_amount}</td>
                      <td className="px-4 py-3">{rule.percentage}%</td>
                      <td className="px-4 py-3">{rule.grace_days}</td>
                      <td className="px-4 py-3">
                        {rule.is_recurring ? "Yes" : "No"}
                      </td>
                      <td className="px-4 py-3">{rule.recurrence_days}</td>
                      <td className="px-4 py-3">
                        {rule.is_active ? "Yes" : "No"}
                      </td>
                      <td className="px-4 py-3">
                        {new Date(rule.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/dashboard/landlord/penalty-rules/${rule.id}/edit`}
                            className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Edit
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDeleteRule(rule.id)}
                            className="rounded-md border border-red-300 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                          >
                            Delete
                          </button>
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