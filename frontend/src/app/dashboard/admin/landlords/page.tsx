"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import { getLandlords, getBillingCategories } from "@/lib/resources";
import type { Landlord, BillingCategory} from "@/types/resources";
import { LandlordViewModal } from "@/components/admin/LandlordViewModal";
import { LandlordFormModal } from "@/components/admin/LandlordFormModal";
import { DeleteLandlordModal } from "@/components/admin/DeleteLandlordModal";

const PAGE_SIZE = 10;

const landlordStatusOptions = [
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
  { label: "Suspended", value: "SUSPENDED" },
];

export default function AdminLandlordsPage() {
  const [landlords, setLandlords] = useState<Landlord[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedLandlord, setSelectedLandlord] =
  useState<Landlord | null>(null);

const [showViewModal, setShowViewModal] =
  useState(false);

const [showFormModal, setShowFormModal] =
  useState(false);

const [showDeleteModal, setShowDeleteModal] =
  useState(false);

const [isEditing, setIsEditing] =
  useState(false);

const [categories, setCategories] =
  useState<BillingCategory[]>([]);


function handleView(
  landlord: Landlord
) {
  setSelectedLandlord(landlord);
  setShowViewModal(true);
}

function handleEdit(
  landlord: Landlord
) {
  setSelectedLandlord(landlord);
  setIsEditing(true);
  setShowFormModal(true);
}

function handleDelete(
  landlord: Landlord
) {
  setSelectedLandlord(landlord);
  setShowDeleteModal(true);
}

function handleAdd() {
  setSelectedLandlord(null);
  setIsEditing(false);
  setShowFormModal(true);
}  
  async function loadCategories() {
  const response =
    await getBillingCategories({
      page_size: 500,
    });

  setCategories(response.results);
}
  async function loadLandlords() {
    try {
      setIsLoading(true);
      setError("");

      const data = await getLandlords({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        status: status || undefined,
      });

      setLandlords(data.results);
      setCount(data.count);
    } catch {
      setError("Failed to load landlords.");
    } finally {
      setIsLoading(false);
    }
  }

useEffect(() => {
  loadLandlords();
  loadCategories();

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
        title="Landlords"
        subtitle="Manage registered property owners"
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
                Landlord Accounts
              </h3>
              <p className="text-sm text-slate-500">
                Total landlords: {count}
              </p>
            </div>

            <button
  onClick={handleAdd}
  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
>
  Add Landlord
</button>
          </div>
        </div>

        <ResourceToolbar
          searchValue={search}
          statusValue={status}
          statusOptions={landlordStatusOptions}
          searchPlaceholder="Search landlords..."
          onSearchChange={handleSearchChange}
          onStatusChange={handleStatusChange}
          onRefresh={loadLandlords}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading landlords...</p>
        ) : landlords.length === 0 ? (
          <EmptyState
            title="No landlords found"
            description="Try changing your search or status filter."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Business</th>
                    <th className="px-4 py-3">Username</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {landlords.map((landlord) => (
                    <tr
                      key={landlord.id}
                      className="border-t border-slate-200"
                    >
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {landlord.business_name}
                      </td>
                      <td className="px-4 py-3">{landlord.user.username}</td>
                      <td className="px-4 py-3">{landlord.contact_phone}</td>
                      <td className="px-4 py-3">
                        {landlord.contact_email || "-"}
                      </td>
                      <td className="px-4 py-3">{landlord.status}</td>
                      <td className="px-4 py-3">
  {new Date(landlord.created_at).toLocaleDateString()}
</td>

<td className="px-4 py-3">
  <div className="flex gap-2">
    <button
      onClick={() => handleView(landlord)}
      className="rounded bg-blue-100 px-3 py-1 text-xs text-blue-700"
    >
      View
    </button>

    <button
      onClick={() => handleEdit(landlord)}
      className="rounded bg-amber-100 px-3 py-1 text-xs text-amber-700"
    >
      Edit
    </button>

    <button
      onClick={() => handleDelete(landlord)}
      className="rounded bg-red-100 px-3 py-1 text-xs text-red-700"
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

        {showViewModal && selectedLandlord && (
  <LandlordViewModal
    landlord={selectedLandlord}
    onClose={() =>
      setShowViewModal(false)
    }
  />
)}

{showFormModal && (
  <LandlordFormModal
    landlord={
      isEditing
        ? selectedLandlord
        : null
    }
    categories={categories}
    onClose={() =>
      setShowFormModal(false)
    }
    onSuccess={loadLandlords}
  />
)}

{showDeleteModal &&
  selectedLandlord && (
    <DeleteLandlordModal
      landlord={selectedLandlord}
      onClose={() =>
        setShowDeleteModal(false)
      }
      onSuccess={loadLandlords}
    />
)}
      </DashboardShell>
    </ProtectedRoute>
  );
}