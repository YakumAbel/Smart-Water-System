"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import { getProperties } from "@/lib/resources";
import type { Property } from "@/types/resources";

const PAGE_SIZE = 10;

export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadProperties() {
    try {
      setIsLoading(true);
      setError("");

      const data = await getProperties({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
      });

      setProperties(data.results);
      setCount(data.count);
    } catch {
      setError("Failed to load properties.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadProperties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  function handleSearchChange(value: string) {
    setPage(1);
    setSearch(value);
  }

  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <DashboardShell
        title="Properties"
        subtitle="All registered properties across landlords"
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            Property List
          </h3>
          <p className="text-sm text-slate-500">Total properties: {count}</p>
        </div>

        <ResourceToolbar
          searchValue={search}
          searchPlaceholder="Search properties..."
          onSearchChange={handleSearchChange}
          onRefresh={loadProperties}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading properties...</p>
        ) : properties.length === 0 ? (
          <EmptyState
            title="No properties found"
            description="Try changing your search."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Landlord</th>
                    <th className="px-4 py-3">Address</th>
                    <th className="px-4 py-3">Latitude</th>
                    <th className="px-4 py-3">Longitude</th>
                    <th className="px-4 py-3">Created</th>
                  </tr>
                </thead>

                <tbody>
                  {properties.map((property) => (
                    <tr key={property.id} className="border-t border-slate-200">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {property.name}
                      </td>
                      <td className="px-4 py-3">{property.landlord_name}</td>
                      <td className="px-4 py-3">{property.address || "-"}</td>
                      <td className="px-4 py-3">{property.latitude || "-"}</td>
                      <td className="px-4 py-3">{property.longitude || "-"}</td>
                      <td className="px-4 py-3">
                        {new Date(property.created_at).toLocaleDateString()}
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