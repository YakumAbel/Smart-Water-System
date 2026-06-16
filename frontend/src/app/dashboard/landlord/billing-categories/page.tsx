"use client";

import { useEffect, useState } from "react";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";

import {
  getCurrentLandlord,
  getBillingCategories,
  getLandlordBillingCategories,
  createLandlordBillingCategory,
  updateLandlordBillingCategory,
  deleteLandlordBillingCategory,
} from "@/lib/resources";

import type {
  BillingCategory,
  Landlord,
  LandlordBillingCategory,
} from "@/types/resources";

const PAGE_SIZE = 10;

export default function LandlordBillingCategoriesPage() {
  const [landlord, setLandlord] =
    useState<Landlord | null>(null);

  const [billingCategories, setBillingCategories] =
    useState<BillingCategory[]>([]);

  const [
    landlordCategories,
    setLandlordCategories,
  ] = useState<
    LandlordBillingCategory[]
  >([]);

  const [count, setCount] =
    useState(0);

  const [page, setPage] =
    useState(1);

  const [search, setSearch] =
    useState("");

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [showCreateModal, setShowCreateModal] =
    useState(false);

  const [showViewModal, setShowViewModal] =
    useState(false);

  const [
    editingAssignment,
    setEditingAssignment,
  ] = useState<LandlordBillingCategory | null>(
    null
  );

  const [isSaving, setIsSaving] =
    useState(false);

  const [formError, setFormError] =
    useState("");
  const [selectedCategory, setSelectedCategory] =
  useState<BillingCategory | null>(null);

  const [formData, setFormData] =
    useState({
      category: "",
      is_active: true,
    });

  async function loadData() {
    try {
      setIsLoading(true);
      setError("");

      let currentLandlord =
        landlord;

      if (!currentLandlord) {
        currentLandlord =
          await getCurrentLandlord();

        setLandlord(
          currentLandlord
        );
      }

      const [
        categoriesResponse,
        assignmentsResponse,
      ] = await Promise.all([
        getBillingCategories({
          page_size: 100,
        }),

        getLandlordBillingCategories({
          landlord:
            currentLandlord.id,
          page,
          page_size:
            PAGE_SIZE,
          search:
            search ||
            undefined,
        }),
      ]);

      setBillingCategories(
        categoriesResponse.results
      );

      setLandlordCategories(
        assignmentsResponse.results
      );

      setCount(
        assignmentsResponse.count
      );
    } catch {
      setError(
        "Failed to load billing categories."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadData();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  function handleSearchChange(
    value: string
  ) {
    setPage(1);
    setSearch(value);
  }

  function openCreateModal() {
    setEditingAssignment(
      null
    );

    setFormData({
      category: "",
      is_active: true,
    });

    setFormError("");

    setShowCreateModal(
      true
    );
  }

function openViewModal(
  category: BillingCategory
) {
  setSelectedCategory(category);
  setShowViewModal(true);
}

  function openEditModal(
    assignment: LandlordBillingCategory
  ) {
    setEditingAssignment(
      assignment
    );

    setFormData({
      category:
        String(
          assignment.category
        ),
      is_active:
        assignment.is_active,
    });

    setFormError("");

    setShowCreateModal(
      true
    );
  }
    async function handleSaveCategory() {
    try {
      if (!landlord) return;

      setIsSaving(true);
      setFormError("");

      const payload = {
        landlord: landlord.id,
        category: Number(formData.category),
        is_active: formData.is_active,
      };

      if (editingAssignment) {
        await updateLandlordBillingCategory(
          editingAssignment.id,
          payload
        );
      } else {
        await createLandlordBillingCategory(
          payload
        );
      }

      setShowCreateModal(false);

      await loadData();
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

  async function handleDeleteAssignment(
    id: number
  ) {
    if (
      !window.confirm(
        "Remove this billing category assignment?"
      )
    ) {
      return;
    }

    try {
      await deleteLandlordBillingCategory(
        id
      );

      await loadData();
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

  function getCategoryDetails(
    categoryId: number
  ) {
    return billingCategories.find(
      (c) => c.id === categoryId
    );
  }

  const activeCount =
    landlordCategories.filter(
      (item) => item.is_active
    ).length;

  const inactiveCount =
    landlordCategories.filter(
      (item) => !item.is_active
    ).length;

  const availableCategories =
    billingCategories.filter(
      (category) =>
        category.is_active
    );

  return (
    <ProtectedRoute
      allowedRoles={["LANDLORD"]}
    >
      <DashboardShell
        title="Billing Categories"
        subtitle={
          landlord
            ? `Manage billing categories for ${landlord.business_name}`
            : "Manage billing categories"
        }
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Assigned Categories
            </p>

            <p className="mt-2 text-2xl font-bold text-slate-900">
              {count}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Active
            </p>

            <p className="mt-2 text-2xl font-bold text-green-700">
              {activeCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Inactive
            </p>

            <p className="mt-2 text-2xl font-bold text-red-700">
              {inactiveCount}
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Assigned Billing Categories
              </h3>

              <p className="text-sm text-slate-500">
                Configure billing tariffs
                available to your tenants
              </p>
            </div>

            <button
              onClick={
                openCreateModal
              }
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Assign Category
            </button>
          </div>
        </div>

        <ResourceToolbar
          searchValue={search}
          statusValue=""
          statusOptions={[]}
          searchPlaceholder="Search categories..."
          onSearchChange={
            handleSearchChange
          }
          onStatusChange={() => {}}
          onRefresh={loadData}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">
            Loading billing categories...
          </p>
        ) : landlordCategories.length ===
          0 ? (
          <EmptyState
            title="No categories assigned"
            description="Assign a billing category to begin billing configuration."
          />
        ) : (   
            <>
                <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Tariff</th>
                  <th className="px-4 py-3">Fixed Charge</th>
                  <th className="px-4 py-3">Service Fee</th>
                  <th className="px-4 py-3">VAT %</th>
                  <th className="px-4 py-3">Penalty %</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {landlordCategories.map((assignment) => {
  const category = getCategoryDetails(
    assignment.category
  );

  if (!category) {
    return (
        <tr key={assignment.id}>
            <td colSpan={9}>
                Category not found
            </td>
        </tr>
    );
}

  return (
                  <tr
                    key={assignment.id}
                    className="border-t border-slate-200"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {category.name}
                    </td>

                    <td className="px-4 py-3">
                      {category.description || "-"}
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
                      {category.vat_percentage}%
                    </td>

                    <td className="px-4 py-3">
                      {category.penalty_default_percentage}%
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          assignment.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {assignment.is_active
                          ? "ACTIVE"
                          : "INACTIVE"}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() =>
                            openViewModal(category)
                          }
                          className="rounded bg-blue-100 px-3 py-1 text-xs text-blue-700"
                        >
                          View
                        </button>

                        <button
                          onClick={() =>
                            openEditModal(assignment)
                          }
                          className="rounded bg-amber-100 px-3 py-1 text-xs text-amber-700"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            handleDeleteAssignment(
  assignment.id
)
                          }
                          className="rounded bg-red-100 px-3 py-1 text-xs text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
                })}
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
{/* VIEW CATEGORY MODAL */}

{showViewModal && selectedCategory && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
    <div className="w-full max-w-3xl rounded-xl bg-white p-6 shadow-xl">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          Billing Category Details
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
            Category Name
          </p>
          <p className="font-medium">
            {selectedCategory.name}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Status
          </p>
          <p className="font-medium">
            {selectedCategory.is_active
              ? "ACTIVE"
              : "INACTIVE"}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Water Tariff
          </p>
          <p className="font-medium">
            {selectedCategory.water_tariff_per_unit}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Fixed Charge
          </p>
          <p className="font-medium">
            {selectedCategory.fixed_charge}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Service Fee
          </p>
          <p className="font-medium">
            {selectedCategory.service_fee}
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">
            VAT Percentage
          </p>
          <p className="font-medium">
            {selectedCategory.vat_percentage}%
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Default Penalty %
          </p>
          <p className="font-medium">
            {selectedCategory.penalty_default_percentage}%
          </p>
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Created At
          </p>
          <p className="font-medium">
            {selectedCategory.created_at
  ? new Date(
      selectedCategory.created_at
    ).toLocaleString()
  : "-"}
          </p>
        </div>

        <div className="md:col-span-2">
          <p className="text-sm text-slate-500">
            Description
          </p>

          <p className="font-medium">
            {selectedCategory.description || "-"}
          </p>
        </div>
      </div>
    </div>
  </div>
)}

{/* ASSIGN / EDIT CATEGORY MODAL */}

{showCreateModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
    <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          {editingAssignment
            ? "Edit Assignment"
            : "Assign Billing Category"}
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
          <pre className="whitespace-pre-wrap">
            {formError}
          </pre>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">
            Billing Category
          </label>

          <select
            value={formData.category}
            onChange={(e) =>
              setFormData({
                ...formData,
                category: e.target.value,
              })
            }
            className="w-full rounded-lg border px-3 py-2"
          >
            <option value="">
              Select Category
            </option>

            {availableCategories.map(
              (category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              )
            )}
          </select>
        </div>

        <div>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  is_active: e.target.checked,
                })
              }
            />

            <span>
              Active Assignment
            </span>
          </label>
        </div>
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
          disabled={isSaving}
          onClick={handleSaveCategory}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white"
        >
          {isSaving
            ? "Saving..."
            : editingAssignment
            ? "Update Assignment"
            : "Assign Category"}
        </button>
      </div>
    </div>
  </div>
  
)}</>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}