"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import { getTenants } from "@/lib/resources";
import type { Tenant } from "@/types/resources";

const PAGE_SIZE = 10;

const tenantStatusOptions = [
  { label: "Active", value: "ACTIVE" },
  { label: "Suspended", value: "SUSPENDED" },
  { label: "Disconnected", value: "DISCONNECTED" },
  { label: "Moved Out", value: "MOVED_OUT" },
];

export default function AdminTenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTenants() {
    try {
      setIsLoading(true);
      setError("");

      const data = await getTenants({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        status: status || undefined,
      });

      setTenants(data.results);
      setCount(data.count);
    } catch {
      setError("Failed to load tenants.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadTenants();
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
      <DashboardShell title="Tenants" subtitle="All registered tenants">
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            Tenant List
          </h3>
          <p className="text-sm text-slate-500">Total tenants: {count}</p>
        </div>

        <ResourceToolbar
          searchValue={search}
          statusValue={status}
          statusOptions={tenantStatusOptions}
          searchPlaceholder="Search tenants..."
          onSearchChange={handleSearchChange}
          onStatusChange={handleStatusChange}
          onRefresh={loadTenants}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading tenants...</p>
        ) : tenants.length === 0 ? (
          <EmptyState
            title="No tenants found"
            description="Try changing your search or status filter."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Username</th>
                    <th className="px-4 py-3">Landlord</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Wallet</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {tenants.map((tenant) => (
                    <tr key={tenant.id} className="border-t border-slate-200">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {tenant.full_name}
                      </td>
                      <td className="px-4 py-3">{tenant.user.username}</td>
                      <td className="px-4 py-3">{tenant.landlord_name}</td>
                      <td className="px-4 py-3">{tenant.phone_number}</td>
                      <td className="px-4 py-3">{tenant.email || "-"}</td>
                      <td className="px-4 py-3">{tenant.category_name}</td>
                      <td className="px-4 py-3">K{tenant.wallet_balance}</td>
                      <td className="px-4 py-3">{tenant.status}</td>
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