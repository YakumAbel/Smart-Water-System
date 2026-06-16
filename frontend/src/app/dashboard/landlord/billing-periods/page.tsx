"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";

import {
  getCurrentLandlord,
  getBillingPeriods,
  createBillingPeriod,
  updateBillingPeriod,
  deleteBillingPeriod,
  openBillingPeriod,
  closeBillingPeriod,
  generateBills,
} from "@/lib/resources";

import type {
  BillingPeriod,
  Landlord,
} from "@/types/resources";

const PAGE_SIZE = 10;

const billingStatusOptions = [
  { label: "Draft", value: "DRAFT" },
  { label: "Open", value: "OPEN" },
  { label: "Closed", value: "CLOSED" },
  { label: "Processed", value: "PROCESSED" },
];

export default function LandlordBillingPeriodsPage() {
  const [landlord, setLandlord] =
    useState<Landlord | null>(null);

  const [periods, setPeriods] = useState<
    BillingPeriod[]
  >([]);

  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] = useState("");

  const [showFormModal, setShowFormModal] =
    useState(false);

  const [showViewModal, setShowViewModal] =
    useState(false);

  const [selectedPeriod, setSelectedPeriod] =
    useState<BillingPeriod | null>(null);

  const [editingPeriod, setEditingPeriod] =
    useState<BillingPeriod | null>(null);

  const [isSaving, setIsSaving] =
    useState(false);

  const [formError, setFormError] =
    useState("");

  const [formData, setFormData] = useState({
    name: "",
    start_date: "",
    end_date: "",
    due_date: "",
  });

  async function loadBillingPeriods() {
    try {
      setIsLoading(true);
      setError("");

      let currentLandlord = landlord;

      if (!currentLandlord) {
        currentLandlord =
          await getCurrentLandlord();

        setLandlord(currentLandlord);
      }

      const data =
        await getBillingPeriods({
          landlord: currentLandlord.id,
          page,
          page_size: PAGE_SIZE,
          search: search || undefined,
          status: status || undefined,
        });

      setPeriods(data.results);
      setCount(data.count);
    } catch {
      setError(
        "Failed to load billing periods."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadBillingPeriods();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, status]);

  function handleSearchChange(
    value: string
  ) {
    setPage(1);
    setSearch(value);
  }

  function handleStatusChange(
    value: string
  ) {
    setPage(1);
    setStatus(value);
  }

  function openCreateModal() {
    setEditingPeriod(null);

    setFormData({
      name: "",
      start_date: "",
      end_date: "",
      due_date: "",
    });

    setFormError("");
    setShowFormModal(true);
  }

  function openEditModal(
    period: BillingPeriod
  ) {
    setEditingPeriod(period);

    setFormData({
      name: period.name,
      start_date: period.start_date,
      end_date: period.end_date,
      due_date: period.due_date,
    });

    setFormError("");
    setShowFormModal(true);
  }

  function openViewModal(
    period: BillingPeriod
  ) {
    setSelectedPeriod(period);
    setShowViewModal(true);
  }

  async function handleSavePeriod() {
    try {
      setIsSaving(true);
      setFormError("");

      if (editingPeriod) {
        await updateBillingPeriod(
          editingPeriod.id,
          formData
        );
      } else {
        await createBillingPeriod(
          formData
        );
      }

      setShowFormModal(false);

      await loadBillingPeriods();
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

  async function handleDeletePeriod(
    id: number
  ) {
    if (
      !window.confirm(
        "Delete this billing period?"
      )
    ) {
      return;
    }

    try {
      await deleteBillingPeriod(id);

      await loadBillingPeriods();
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

  async function handleOpenPeriod(
    id: number
  ) {
    if (
      !window.confirm(
        "Open this billing period?"
      )
    ) {
      return;
    }

    try {
      await openBillingPeriod(id);

      await loadBillingPeriods();
    } catch (error: any) {
      alert(
        error?.response?.data?.detail ||
          "Failed to open period."
      );
    }
  }

  async function handleClosePeriod(
    id: number
  ) {
    if (
      !window.confirm(
        "Close this billing period?"
      )
    ) {
      return;
    }

    try {
      await closeBillingPeriod(id);

      await loadBillingPeriods();
    } catch (error: any) {
      alert(
        error?.response?.data?.detail ||
          "Failed to close period."
      );
    }
  }

    async function handleGenerateBills(
    id: number
  ) {
    if (
      !window.confirm(
        "Generate bills for this billing period?"
      )
    ) {
      return;
    }

    try {
      await generateBills(id);

      alert(
        "Bills generated successfully."
      );

      await loadBillingPeriods();
    } catch (error: any) {
      alert(
        error?.response?.data?.detail ||
          "Failed to generate bills."
      );
    }
  }

  function getStatusClass(
    status: string
  ) {
    switch (status) {
      case "DRAFT":
        return "bg-slate-100 text-slate-700";

      case "OPEN":
        return "bg-green-100 text-green-700";

      case "CLOSED":
        return "bg-amber-100 text-amber-700";

      case "PROCESSED":
        return "bg-blue-100 text-blue-700";

      default:
        return "bg-slate-100 text-slate-700";
    }
  }

  const draftCount = periods.filter(
    (p) => p.status === "DRAFT"
  ).length;

  const openCount = periods.filter(
    (p) => p.status === "OPEN"
  ).length;

  const closedCount = periods.filter(
    (p) => p.status === "CLOSED"
  ).length;

  const processedCount =
    periods.filter(
      (p) =>
        p.status === "PROCESSED"
    ).length;

  return (
    <ProtectedRoute
      allowedRoles={["LANDLORD"]}
    >
      <DashboardShell
        title="Billing Periods"
        subtitle={
          landlord
            ? `Billing periods for ${landlord.business_name}`
            : "Manage billing periods"
        }
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 grid gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Total Periods
            </p>

            <p className="mt-2 text-2xl font-bold text-slate-900">
              {count}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Draft
            </p>

            <p className="mt-2 text-2xl font-bold text-slate-700">
              {draftCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Open
            </p>

            <p className="mt-2 text-2xl font-bold text-green-700">
              {openCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
  <p className="text-sm text-slate-500">
    Closed
  </p>

  <p className="mt-2 text-2xl font-bold text-amber-700">
    {closedCount}
  </p>
</div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Processed
            </p>

            <p className="mt-2 text-2xl font-bold text-blue-700">
              {processedCount}
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Billing Period List
              </h3>

              <p className="text-sm text-slate-500">
                Manage billing cycles
              </p>
            </div>

            <button
              onClick={
                openCreateModal
              }
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Create Billing Period
            </button>
          </div>
        </div>

        <ResourceToolbar
          searchValue={search}
          statusValue={status}
          statusOptions={
            billingStatusOptions
          }
          searchPlaceholder="Search billing periods..."
          onSearchChange={
            handleSearchChange
          }
          onStatusChange={
            handleStatusChange
          }
          onRefresh={
            loadBillingPeriods
          }
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">
            Loading billing
            periods...
          </p>
        ) : periods.length === 0 ? (
          <EmptyState
            title="No billing periods found"
            description="Create a billing period to begin billing."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">
                      Name
                    </th>

                    <th className="px-4 py-3">
                      Start
                    </th>

                    <th className="px-4 py-3">
                      End
                    </th>

                    <th className="px-4 py-3">
                      Due Date
                    </th>

                    <th className="px-4 py-3">
                      Status
                    </th>

                    <th className="px-4 py-3">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {periods.map(
                    (period) => (
                      <tr
                        key={period.id}
                        className="border-t border-slate-200"
                      >
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {period.name}
                        </td>

                        <td className="px-4 py-3">
                          {new Date(
                            period.start_date
                          ).toLocaleDateString()}
                        </td>

                        <td className="px-4 py-3">
                          {new Date(
                            period.end_date
                          ).toLocaleDateString()}
                        </td>

                        <td className="px-4 py-3">
                          {new Date(
                            period.due_date
                          ).toLocaleDateString()}
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(
                              period.status
                            )}`}
                          >
                            {
                              period.status
                            }
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                                                      <button
                              onClick={() =>
                                openViewModal(
                                  period
                                )
                              }
                              className="rounded bg-blue-100 px-3 py-1 text-xs text-blue-700"
                            >
                              View
                            </button>

                            {period.status ===
                              "DRAFT" && (
                              <>
                                <button
                                  onClick={() =>
                                    openEditModal(
                                      period
                                    )
                                  }
                                  className="rounded bg-amber-100 px-3 py-1 text-xs text-amber-700"
                                >
                                  Edit
                                </button>

                                <button
                                  onClick={() =>
                                    handleOpenPeriod(
                                      period.id
                                    )
                                  }
                                  className="rounded bg-green-100 px-3 py-1 text-xs text-green-700"
                                >
                                  Open
                                </button>

                                <button
                                  onClick={() =>
                                    handleDeletePeriod(
                                      period.id
                                    )
                                  }
                                  className="rounded bg-red-100 px-3 py-1 text-xs text-red-700"
                                >
                                  Delete
                                </button>
                              </>
                            )}

                            {period.status ===
                              "OPEN" && (
                              <button
                                onClick={() =>
                                  handleClosePeriod(
                                    period.id
                                  )
                                }
                                className="rounded bg-amber-100 px-3 py-1 text-xs text-amber-700"
                              >
                                Close
                              </button>
                            )}

                            {period.status ===
                              "CLOSED" && (
                              <button
                                onClick={() =>
                                  handleGenerateBills(
                                    period.id
                                  )
                                }
                                className="rounded bg-purple-100 px-3 py-1 text-xs text-purple-700"
                              >
                                Generate Bills
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              count={count}
              page={page}
              pageSize={PAGE_SIZE}
              onPageChange={
                setPage
              }
            />
          </div>
        )}

        {showViewModal &&
          selectedPeriod && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
              <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-xl font-semibold">
                    Billing Period
                    Details
                  </h2>

                  <button
                    onClick={() =>
                      setShowViewModal(
                        false
                      )
                    }
                    className="rounded-lg border px-3 py-1"
                  >
                    Close
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-sm text-slate-500">
                      Name
                    </p>
                    <p className="font-medium">
                      {
                        selectedPeriod.name
                      }
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Status
                    </p>
                    <p className="font-medium">
                      {
                        selectedPeriod.status
                      }
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Start Date
                    </p>
                    <p className="font-medium">
                      {new Date(
                        selectedPeriod.start_date
                      ).toLocaleDateString()}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      End Date
                    </p>
                    <p className="font-medium">
                      {new Date(
                        selectedPeriod.end_date
                      ).toLocaleDateString()}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Due Date
                    </p>
                    <p className="font-medium">
                      {new Date(
                        selectedPeriod.due_date
                      ).toLocaleDateString()}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Created At
                    </p>
                    <p className="font-medium">
                      {new Date(
                        selectedPeriod.created_at
                      ).toLocaleDateString()}
                    </p>
                  </div>

                  {selectedPeriod.opened_at && (
                    <div>
                      <p className="text-sm text-slate-500">
                        Opened At
                      </p>
                      <p className="font-medium">
                        {new Date(
                          selectedPeriod.opened_at
                        ).toLocaleString()}
                      </p>
                    </div>
                  )}

                  {selectedPeriod.closed_at && (
                    <div>
                      <p className="text-sm text-slate-500">
                        Closed At
                      </p>
                      <p className="font-medium">
                        {new Date(
                          selectedPeriod.closed_at
                        ).toLocaleString()}
                      </p>
                    </div>
                  )}

                  {selectedPeriod.processed_at && (
                    <div>
                      <p className="text-sm text-slate-500">
                        Processed At
                      </p>
                      <p className="font-medium">
                        {new Date(
                          selectedPeriod.processed_at
                        ).toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        {showFormModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold">
                  {editingPeriod
                    ? "Edit Billing Period"
                    : "Create Billing Period"}
                </h2>

                <button
                  onClick={() =>
                    setShowFormModal(
                      false
                    )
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
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Name
                  </label>

                  <input
                    type="text"
                    value={
                      formData.name
                    }
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        name: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border px-3 py-2"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Start Date
                  </label>

                  <input
                    type="date"
                    value={
                      formData.start_date
                    }
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        start_date:
                          e.target.value,
                      })
                    }
                    className="w-full rounded-lg border px-3 py-2"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    End Date
                  </label>

                  <input
                    type="date"
                    value={
                      formData.end_date
                    }
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        end_date:
                          e.target.value,
                      })
                    }
                    className="w-full rounded-lg border px-3 py-2"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Due Date
                  </label>

                  <input
                    type="date"
                    value={
                      formData.due_date
                    }
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        due_date:
                          e.target.value,
                      })
                    }
                    className="w-full rounded-lg border px-3 py-2"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() =>
                    setShowFormModal(
                      false
                    )
                  }
                  className="rounded-lg border px-4 py-2"
                >
                  Cancel
                </button>

                <button
                  disabled={
                    isSaving
                  }
                  onClick={
                    handleSavePeriod
                  }
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white"
                >
                  {isSaving
                    ? "Saving..."
                    : editingPeriod
                    ? "Update Period"
                    : "Create Period"}
                </button>
              </div>
            </div>
          </div>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}