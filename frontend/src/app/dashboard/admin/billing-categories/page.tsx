"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import { getBillingCategories } from "@/lib/resources";
import { createBillingCategory } from "@/lib/resources";
import type { BillingCategory } from "@/types/resources";

const PAGE_SIZE = 10;

export default function AdminBillingCategoriesPage() {
  const [categories, setCategories] = useState<BillingCategory[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] =
  useState(false);

const [isSaving, setIsSaving] =
  useState(false);

const [formError, setFormError] =
  useState("");

const [formData, setFormData] =
  useState({
    name: "",
    description: "",
    water_tariff_per_unit: "",
    fixed_charge: "",
    service_fee: "",
    vat_percentage: "",
    penalty_default_percentage: "",
    is_active: true,
  });

  async function handleCreateCategory() {
  try {
    setIsSaving(true);
    setFormError("");

    await createBillingCategory({
      name: formData.name,
      description: formData.description,
      water_tariff_per_unit:
        Number(formData.water_tariff_per_unit),
      fixed_charge:
        Number(formData.fixed_charge),
      service_fee:
        Number(formData.service_fee),
      vat_percentage:
        Number(formData.vat_percentage),
      penalty_default_percentage:
        Number(formData.penalty_default_percentage),
      is_active: formData.is_active,
    });

    setShowCreateModal(false);

    setFormData({
      name: "",
      description: "",
      water_tariff_per_unit: "",
      fixed_charge: "",
      service_fee: "",
      vat_percentage: "",
      penalty_default_percentage: "",
      is_active: true,
    });

    await loadCategories();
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

  async function loadCategories() {
    try {
      setIsLoading(true);
      setError("");

const data =
  await getBillingCategories({
    page,
    page_size: PAGE_SIZE,
    search:
      search || undefined,
  });

setCategories(data.results);
setCount(data.count);

setCategories(data.results);
setCount(data.count);

      setCategories(data.results);
      setCount(data.count);
    } catch {
      setError("Failed to load billing categories.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  function handleSearchChange(value: string) {
    setPage(1);
    setSearch(value);
  }

  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <DashboardShell
        title="Billing Categories"
        subtitle="Manage water tariff and billing categories"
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
                Billing Categories
              </h3>

              <p className="text-sm text-slate-500">
                Total categories: {count}
              </p>
            </div>

<button
  onClick={() =>
    setShowCreateModal(true)
  }
  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
>
  Add Category
</button>
          </div>
        </div>

        <ResourceToolbar
          searchValue={search}
          statusValue=""
          statusOptions={[]}
          searchPlaceholder="Search billing categories..."
          onSearchChange={handleSearchChange}
          onStatusChange={() => {}}
          onRefresh={loadCategories}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">
            Loading billing categories...
          </p>
        ) : categories.length === 0 ? (
          <EmptyState
            title="No billing categories found"
            description="No billing categories are currently available."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Water Tariff</th>
                    <th className="px-4 py-3">Fixed Charge</th>
                    <th className="px-4 py-3">Service Fee</th>
                    <th className="px-4 py-3">VAT (%)</th>
                    <th className="px-4 py-3">Created</th>
                  </tr>
                </thead>

                <tbody>
                  {categories.map((category) => (
                    <tr
                      key={category.id}
                      className="border-t border-slate-200"
                    >
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {category.name}
                      </td>

                      <td className="px-4 py-3">
                        {category.water_tariff_per_unit}
                      </td>

                      <td className="px-4 py-3">
                        {category.fixed_charge}
                      </td>

                      <td className="px-4 py-3">
                        {category.service_fee}
                      </td>

                      <td className="px-4 py-3">
                        {category.vat_percentage}
                      </td>

                      <td className="px-4 py-3">
                        {new Date(
                          category.created_at
                        ).toLocaleDateString()}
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

        {showCreateModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
    <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          Create Billing Category
        </h2>

        <button
          onClick={() =>
            setShowCreateModal(false)
          }
          className="rounded-lg border px-3 py-1"
        >
          Close
        </button>
      </div>

      {formError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <pre>{formError}</pre>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <input
          placeholder="Category Name"
          value={formData.name}
          onChange={(e) =>
            setFormData({
              ...formData,
              name: e.target.value,
            })
          }
          className="rounded-lg border px-3 py-2"
        />

        <input
          placeholder="Water Tariff"
          value={
            formData.water_tariff_per_unit
          }
          onChange={(e) =>
            setFormData({
              ...formData,
              water_tariff_per_unit:
                e.target.value,
            })
          }
          className="rounded-lg border px-3 py-2"
        />

        <input
          placeholder="Fixed Charge"
          value={formData.fixed_charge}
          onChange={(e) =>
            setFormData({
              ...formData,
              fixed_charge:
                e.target.value,
            })
          }
          className="rounded-lg border px-3 py-2"
        />

        <input
          placeholder="Service Fee"
          value={formData.service_fee}
          onChange={(e) =>
            setFormData({
              ...formData,
              service_fee:
                e.target.value,
            })
          }
          className="rounded-lg border px-3 py-2"
        />

        <input
          placeholder="VAT %"
          value={formData.vat_percentage}
          onChange={(e) =>
            setFormData({
              ...formData,
              vat_percentage:
                e.target.value,
            })
          }
          className="rounded-lg border px-3 py-2"
        />

        <input
          placeholder="Penalty %"
          value={
            formData.penalty_default_percentage
          }
          onChange={(e) =>
            setFormData({
              ...formData,
              penalty_default_percentage:
                e.target.value,
            })
          }
          className="rounded-lg border px-3 py-2"
        />

        <textarea
          placeholder="Description"
          value={formData.description}
          onChange={(e) =>
            setFormData({
              ...formData,
              description:
                e.target.value,
            })
          }
          className="md:col-span-2 rounded-lg border px-3 py-2"
          rows={3}
        />

        <label className="md:col-span-2 flex items-center gap-3">
          <input
            type="checkbox"
            checked={formData.is_active}
            onChange={(e) =>
              setFormData({
                ...formData,
                is_active:
                  e.target.checked,
              })
            }
          />

          Active Category
        </label>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={() =>
            setShowCreateModal(false)
          }
          className="rounded-lg border px-4 py-2"
        >
          Cancel
        </button>

        <button
          onClick={
            handleCreateCategory
          }
          disabled={isSaving}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white"
        >
          {isSaving
            ? "Saving..."
            : "Create Category"}
        </button>
      </div>
    </div>
  </div>
)}
      </DashboardShell>
    </ProtectedRoute>
  );
}