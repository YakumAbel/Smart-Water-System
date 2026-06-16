"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import { getMeters } from "@/lib/resources";
import type { Meter } from "@/types/resources";

const PAGE_SIZE = 10;

const meterStatusOptions = [
  { label: "Available", value: "AVAILABLE" },
  { label: "Assigned", value: "ASSIGNED" },
  { label: "Faulty", value: "FAULTY" },
  { label: "Inactive", value: "INACTIVE" },
  { label: "Suspended", value: "SUSPENDED" },
];

export default function AdminMetersPage() {
  const [meters, setMeters] = useState<Meter[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadMeters() {
    try {
      setIsLoading(true);
      setError("");

      const data = await getMeters({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        status: status || undefined,
      });

      setMeters(data.results);
      setCount(data.count);
    } catch {
      setError("Failed to load meters.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadMeters();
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
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <DashboardShell title="Meters" subtitle="All installed water meters">
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Meter List</h3>
          <p className="text-sm text-slate-500">Total meters: {count}</p>
        </div>

        <ResourceToolbar
          searchValue={search}
          statusValue={status}
          statusOptions={meterStatusOptions}
          searchPlaceholder="Search meters..."
          onSearchChange={handleSearchChange}
          onStatusChange={handleStatusChange}
          onRefresh={loadMeters}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading meters...</p>
        ) : meters.length === 0 ? (
          <EmptyState
            title="No meters found"
            description="Try changing your search or status filter."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Meter Number</th>
                    <th className="px-4 py-3">Landlord</th>
                    <th className="px-4 py-3">Property</th>
                    <th className="px-4 py-3">Zone</th>
                    <th className="px-4 py-3">Unit</th>
                    <th className="px-4 py-3">Tenant</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Last Reading</th>
                  </tr>
                </thead>

                <tbody>
                  {meters.map((meter) => (
                    <tr key={meter.id} className="border-t border-slate-200">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {meter.meter_number}
                      </td>
                      <td className="px-4 py-3">{meter.landlord_name}</td>
                      <td className="px-4 py-3">
                        {meter.property_name || "-"}
                      </td>
                      <td className="px-4 py-3">{meter.zone_name || "-"}</td>
                      <td className="px-4 py-3">{meter.unit_number || "-"}</td>
                      <td className="px-4 py-3">{meter.tenant_name || "-"}</td>
                      <td className="px-4 py-3">{meter.meter_type}</td>
                      <td className="px-4 py-3">{meter.status}</td>
                      <td className="px-4 py-3">{meter.last_reading}</td>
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