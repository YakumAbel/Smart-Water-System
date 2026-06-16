"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import {
  getCurrentLandlord,
  getTenants,
  createTenant,
  updateTenant,
  deleteTenant,
  getLandlordBillingCategories,
} from "@/lib/resources";
import type {
  Landlord,
  Tenant,
  LandlordBillingCategory,
} from "@/types/resources";

const PAGE_SIZE = 10;

const tenantStatusOptions = [
  { label: "Active", value: "ACTIVE" },
  { label: "Suspended", value: "SUSPENDED" },
  { label: "Disconnected", value: "DISCONNECTED" },
  { label: "Moved Out", value: "MOVED_OUT" },
];

export default function LandlordTenantsPage() {
  const [landlord, setLandlord] = useState<Landlord | null>(null);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [showFormModal, setShowFormModal] =
  useState(false);

const [showViewModal, setShowViewModal] =
  useState(false);

const [selectedTenant, setSelectedTenant] =
  useState<Tenant | null>(null);

const [editingTenant, setEditingTenant] =
  useState<Tenant | null>(null);

const [categories, setCategories] = useState<
  LandlordBillingCategory[]
>([]);

const [isSaving, setIsSaving] = useState(false);

const [formError, setFormError] = useState("");

const [formData, setFormData] = useState({
  username: "",
  password: "",
  category: "",
  full_name: "",
  phone_number: "",
  email: "",
  status: "ACTIVE",
});

  async function loadTenants() {
    try {
      setIsLoading(true);
      setError("");

      let currentLandlord = landlord;

      if (!currentLandlord) {
        currentLandlord = await getCurrentLandlord();
        setLandlord(currentLandlord);
      }

      const data = await getTenants({
        landlord: currentLandlord.id,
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
async function loadCategories() {
  try {
    const data =
      await getLandlordBillingCategories({
        page_size: 100,
      });

    setCategories(data.results);
  } catch (error) {
    console.error(error);
  }
}
  useEffect(() => {
    loadTenants();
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

  function openCreateModal() {
  setEditingTenant(null);

  setFormData({
    username: "",
    password: "",
    category: "",
    full_name: "",
    phone_number: "",
    email: "",
    status: "ACTIVE",
  });

  setFormError("");
  setShowFormModal(true);
}

function openEditModal(tenant: Tenant) {
  setEditingTenant(tenant);

  setFormData({
    username: tenant.user.username,
    password: "",
    category: String(tenant.category),
    full_name: tenant.full_name,
    phone_number: tenant.phone_number,
    email: tenant.email || "",
    status: tenant.status,
  });

  setFormError("");
  setShowFormModal(true);
}

function openViewModal(tenant: Tenant) {
  setSelectedTenant(tenant);
  setShowViewModal(true);
}
async function handleSaveTenant() {
  try {
    setIsSaving(true);
    setFormError("");

    if (editingTenant) {
      await updateTenant(editingTenant.id, {
        category: Number(formData.category),
        full_name: formData.full_name,
        phone_number: formData.phone_number,
        email: formData.email,
        status: formData.status,
      });
    } else {
      await createTenant({
        username: formData.username,
        password: formData.password,
        category: Number(formData.category),
        full_name: formData.full_name,
        phone_number: formData.phone_number,
        email: formData.email,
      });
    }

    setShowFormModal(false);

    await loadTenants();
  } catch (error: any) {
    setFormError(
      JSON.stringify(
        error?.response?.data,
        null,
        2
      )
    );
  } finally {
    setIsSaving(false);
  }
}

async function handleDeleteTenant(id: number) {
  if (
    !window.confirm(
      "Delete this tenant permanently?"
    )
  ) {
    return;
  }

  try {
    await deleteTenant(id);

    await loadTenants();
  } catch (error: any) {
    alert(
      JSON.stringify(
        error?.response?.data,
        null,
        2
      )
    );
  }
}

  return (
    <ProtectedRoute allowedRoles={["LANDLORD"]}>
      <DashboardShell
        title="Tenants"
        subtitle={
          landlord ? `Tenants for ${landlord.business_name}` : "My tenants"
        }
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
                Tenant List
              </h3>
              <p className="text-sm text-slate-500">Total tenants: {count}</p>
            </div>

<button
  onClick={openCreateModal}
  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
>
  Add Tenant
</button>
          </div>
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
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Wallet</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {tenants.map((tenant) => (
                    <tr key={tenant.id} className="border-t border-slate-200">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {tenant.full_name}
                      </td>
                      <td className="px-4 py-3">{tenant.user.username}</td>
                      <td className="px-4 py-3">{tenant.phone_number}</td>
                      <td className="px-4 py-3">{tenant.email || "-"}</td>
                      <td className="px-4 py-3">{tenant.category_name}</td>
                      <td className="px-4 py-3">XAF{tenant.wallet_balance}</td>
                      <td className="px-4 py-3">{tenant.status}</td>
                      <td className="px-4 py-3">
  <div className="flex gap-2">
    <button
      onClick={() => openViewModal(tenant)}
      className="rounded bg-blue-100 px-3 py-1 text-xs text-blue-700"
    >
      View
    </button>

    <button
      onClick={() => openEditModal(tenant)}
      className="rounded bg-amber-100 px-3 py-1 text-xs text-amber-700"
    >
      Edit
    </button>

    <button
      onClick={() => handleDeleteTenant(tenant.id)}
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

        {showViewModal && selectedTenant && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
    <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          Tenant Details
        </h2>

        <button
          onClick={() => setShowViewModal(false)}
          className="rounded-lg border px-3 py-1"
        >
          Close
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <p className="text-sm text-slate-500">
            Full Name
          </p>
          <p className="font-medium">
            {selectedTenant.full_name}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Username
          </p>
          <p className="font-medium">
            {selectedTenant.user.username}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Phone Number
          </p>
          <p className="font-medium">
            {selectedTenant.phone_number}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Email
          </p>
          <p className="font-medium">
            {selectedTenant.email || "-"}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Category
          </p>
          <p className="font-medium">
            {selectedTenant.category_name}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Wallet Balance
          </p>
          <p className="font-medium">
            XAF{selectedTenant.wallet_balance}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Status
          </p>
          <p className="font-medium">
            {selectedTenant.status}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Created
          </p>
          <p className="font-medium">
            {new Date(
              selectedTenant.created_at
            ).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  </div>
)}

{showFormModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
    <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          {editingTenant
            ? "Edit Tenant"
            : "Add Tenant"}
        </h2>

        <button
          onClick={() =>
            setShowFormModal(false)
          }
          className="rounded-lg border px-3 py-1"
        >
          Close
        </button>
      </div>

      {formError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <pre className="whitespace-pre-wrap">
            {formError}
          </pre>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {!editingTenant && (
          <>
            <div>
              <label className="mb-1 block text-sm font-medium">
                Username
              </label>

              <input
                type="text"
                value={formData.username}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    username:
                      e.target.value,
                  })
                }
                className="w-full rounded-lg border px-3 py-2"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Password
              </label>

              <input
                type="password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    password:
                      e.target.value,
                  })
                }
                className="w-full rounded-lg border px-3 py-2"
              />
            </div>
          </>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium">
            Full Name
          </label>

          <input
            type="text"
            value={formData.full_name}
            onChange={(e) =>
              setFormData({
                ...formData,
                full_name:
                  e.target.value,
              })
            }
            className="w-full rounded-lg border px-3 py-2"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Phone Number
          </label>

          <input
            type="text"
            value={formData.phone_number}
            onChange={(e) =>
              setFormData({
                ...formData,
                phone_number:
                  e.target.value,
              })
            }
            className="w-full rounded-lg border px-3 py-2"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Email
          </label>

          <input
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData({
                ...formData,
                email:
                  e.target.value,
              })
            }
            className="w-full rounded-lg border px-3 py-2"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Billing Category
          </label>

          <select
            value={formData.category}
            onChange={(e) =>
              setFormData({
                ...formData,
                category:
                  e.target.value,
              })
            }
            className="w-full rounded-lg border px-3 py-2"
          >
            <option value="">
              Select Category
            </option>

            {categories.map((cat) => (
              <option
                key={cat.id}
                value={cat.category}
              >
                {cat.category_name}
              </option>
            ))}
          </select>
        </div>

        {editingTenant && (
          <div>
            <label className="mb-1 block text-sm font-medium">
              Status
            </label>

            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  status:
                    e.target.value,
                })
              }
              className="w-full rounded-lg border px-3 py-2"
            >
              <option value="ACTIVE">
                ACTIVE
              </option>

              <option value="SUSPENDED">
                SUSPENDED
              </option>

              <option value="DISCONNECTED">
                DISCONNECTED
              </option>

              <option value="MOVED_OUT">
                MOVED_OUT
              </option>
            </select>
          </div>
        )}
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={() =>
            setShowFormModal(false)
          }
          className="rounded-lg border px-4 py-2"
        >
          Cancel
        </button>

        <button
          disabled={isSaving}
          onClick={handleSaveTenant}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white"
        >
          {isSaving
            ? "Saving..."
            : editingTenant
            ? "Update Tenant"
            : "Create Tenant"}
        </button>
      </div>
    </div>
  </div>
)}
      </DashboardShell>
    </ProtectedRoute>
  );
}
