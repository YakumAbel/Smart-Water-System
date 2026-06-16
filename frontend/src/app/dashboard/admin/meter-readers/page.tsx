"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import { getMeterReaderProfiles } from "@/lib/resources";
import type { MeterReaderProfile } from "@/types/resources";

const PAGE_SIZE = 10;

const meterReaderStatusOptions = [
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
  { label: "Suspended", value: "SUSPENDED" },
];

export default function AdminMeterReadersPage() {
  const [meterReaders, setMeterReaders] = useState<MeterReaderProfile[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadMeterReaders() {
    try {
      setIsLoading(true);
      setError("");

      const data = await getMeterReaderProfiles({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        status: status || undefined,
      });

      setMeterReaders(data.results);
      setCount(data.count);
    } catch {
      setError("Failed to load meter readers.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadMeterReaders();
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
      <DashboardShell
        title="Meter Readers"
        subtitle="Manage registered meter readers"
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Meter Reader Accounts
              </h3>
              <p className="text-sm text-slate-500">
                Total meter readers: {count}
              </p>
            </div>

            <button
              disabled
              className="rounded-lg bg-slate-300 px-4 py-2 text-sm font-medium text-white"
            >
              Add Meter Reader Soon
            </button>
          </div>
        </div>

        <ResourceToolbar
          searchValue={search}
          statusValue={status}
          statusOptions={meterReaderStatusOptions}
          searchPlaceholder="Search meter readers..."
          onSearchChange={handleSearchChange}
          onStatusChange={handleStatusChange}
          onRefresh={loadMeterReaders}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading meter readers...</p>
        ) : meterReaders.length === 0 ? (
          <EmptyState
            title="No meter readers found"
            description="Try changing your search or status filter."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Full Name</th>
                    <th className="px-4 py-3">Username</th>
                    <th className="px-4 py-3">Landlord</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Created</th>
                  </tr>
                </thead>

                <tbody>
                  {meterReaders.map((reader) => (
                    <tr
                      key={reader.id}
                      className="border-t border-slate-200"
                    >
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {reader.full_name}
                      </td>

                      <td className="px-4 py-3">
                        {reader.user.username}
                      </td>

                      <td className="px-4 py-3">
                        {reader.landlord_name}
                      </td>

                      <td className="px-4 py-3">
                        {reader.phone_number}
                      </td>

                      <td className="px-4 py-3">
                        {reader.email || "-"}
                      </td>

                      <td className="px-4 py-3">
                        {reader.status}
                      </td>

                      <td className="px-4 py-3">
                        {new Date(reader.created_at).toLocaleDateString()}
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