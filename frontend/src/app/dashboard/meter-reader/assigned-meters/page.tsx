"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import { getCurrentMeterReaderProfile } from "@/lib/meterReader";
import { getMeterReaderAssignments } from "@/lib/resources";
import { useAuthStore } from "@/store/authStore";
import type {
  MeterReaderAssignment,
  MeterReaderProfile,
} from "@/types/resources";

const PAGE_SIZE = 10;

export default function MeterReaderAssignedMetersPage() {
  const { user } = useAuthStore();

  const [profile, setProfile] = useState<MeterReaderProfile | null>(null);
  const [assignments, setAssignments] = useState<MeterReaderAssignment[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAssignments() {
    try {
      setIsLoading(true);
      setError("");

      let currentProfile = profile;

      if (!currentProfile) {
        currentProfile = await getCurrentMeterReaderProfile(user);
        setProfile(currentProfile);
      }

      if (!currentProfile) {
        setAssignments([]);
        setCount(0);
        setError("Meter reader profile was not found for this user.");
        return;
      }

      const data = await getMeterReaderAssignments({
        meter_reader: currentProfile.id,
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
      });

      setAssignments(data.results);
      setCount(data.count);
    } catch {
      setError("Failed to load assigned meters.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadAssignments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, user?.id]);

  function handleSearchChange(value: string) {
    setPage(1);
    setSearch(value);
  }

  return (
    <ProtectedRoute allowedRoles={["METER_READER"]}>
      <DashboardShell
        title="Assigned Meters"
        subtitle={
          profile
            ? `Assigned meters for ${profile.full_name}`
            : "Meters assigned to you"
        }
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            Meter Assignments
          </h3>
          <p className="text-sm text-slate-500">
            Total assigned meters: {count}
          </p>
        </div>

        <ResourceToolbar
          searchValue={search}
          searchPlaceholder="Search assigned meters..."
          onSearchChange={handleSearchChange}
          onRefresh={loadAssignments}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading assigned meters...</p>
        ) : assignments.length === 0 ? (
          <EmptyState
            title="No assigned meters found"
            description="Assigned meters will appear here."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Meter Number</th>
                    <th className="px-4 py-3">Meter ID</th>
                    <th className="px-4 py-3">Assigned At</th>
                    <th className="px-4 py-3">Assigned By</th>
                  </tr>
                </thead>

                <tbody>
                  {assignments.map((assignment) => (
                    <tr
                      key={assignment.id}
                      className="border-t border-slate-200"
                    >
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {assignment.meter_number}
                      </td>
                      <td className="px-4 py-3">{assignment.meter}</td>
                      <td className="px-4 py-3">
                        {new Date(assignment.assigned_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        {assignment.assigned_by || "-"}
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
