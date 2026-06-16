"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import { getMeterReadings } from "@/lib/resources";
import { useAuthStore } from "@/store/authStore";
import type { MeterReading } from "@/types/resources";

const PAGE_SIZE = 10;

const flaggedOptions = [
  { label: "Flagged", value: "true" },
  { label: "Not Flagged", value: "false" },
];

export default function MeterReaderReadingsPage() {
  const { user } = useAuthStore();

  const [readings, setReadings] = useState<MeterReading[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [flagged, setFlagged] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReadings() {
    try {
      setIsLoading(true);
      setError("");

      if (!user) {
        setReadings([]);
        setCount(0);
        return;
      }

      const data = await getMeterReadings({
        submitted_by: user.id,
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        is_flagged:
          flagged === ""
            ? undefined
            : flagged === "true"
            ? true
            : false,
      });

      setReadings(data.results);
      setCount(data.count);
    } catch {
      setError("Failed to load reading history.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadReadings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, flagged, user?.id]);

  function handleSearchChange(value: string) {
    setPage(1);
    setSearch(value);
  }

  function handleFlaggedChange(value: string) {
    setPage(1);
    setFlagged(value);
  }

  return (
    <ProtectedRoute allowedRoles={["METER_READER"]}>
      <DashboardShell
        title="Reading History"
        subtitle="Meter readings submitted by you"
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            Submitted Readings
          </h3>
          <p className="text-sm text-slate-500">Total readings: {count}</p>
        </div>

        <ResourceToolbar
          searchValue={search}
          statusValue={flagged}
          statusOptions={flaggedOptions}
          searchPlaceholder="Search readings..."
          onSearchChange={handleSearchChange}
          onStatusChange={handleFlaggedChange}
          onRefresh={loadReadings}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading readings...</p>
        ) : readings.length === 0 ? (
          <EmptyState
            title="No readings found"
            description="Submitted readings will appear here."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Period</th>
                    <th className="px-4 py-3">Meter</th>
                    <th className="px-4 py-3">Tenant</th>
                    <th className="px-4 py-3">Previous</th>
                    <th className="px-4 py-3">Current</th>
                    <th className="px-4 py-3">Consumption</th>
                    <th className="px-4 py-3">Flagged</th>
                    <th className="px-4 py-3">Submitted</th>
                  </tr>
                </thead>

                <tbody>
                  {readings.map((reading) => (
                    <tr key={reading.id} className="border-t border-slate-200">
                      <td className="px-4 py-3">
                        {reading.billing_period_name}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {reading.meter_number}
                      </td>
                      <td className="px-4 py-3">{reading.tenant_name}</td>
                      <td className="px-4 py-3">{reading.previous_reading}</td>
                      <td className="px-4 py-3">{reading.current_reading}</td>
                      <td className="px-4 py-3">{reading.consumption} m³</td>
                      <td className="px-4 py-3">
                        {reading.is_flagged ? "Yes" : "No"}
                      </td>
                      <td className="px-4 py-3">
                        {new Date(reading.submitted_at).toLocaleDateString()}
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
