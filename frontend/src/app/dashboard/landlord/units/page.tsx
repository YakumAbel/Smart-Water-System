"use client";

import { useEffect, useState } from "react";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";

import {
  getCurrentLandlord,
  getBuildings,
  getTenants,
  getUnits,
  createUnit,
  updateUnit,
  deleteUnit,
} from "@/lib/resources";

import type {
  Building,
  Landlord,
  Tenant,
  Unit,
} from "@/types/resources";

const PAGE_SIZE = 10;

export default function LandlordUnitsPage() {
  const [landlord, setLandlord] =
    useState<Landlord | null>(null);

  const [units, setUnits] =
    useState<Unit[]>([]);

  const [buildings, setBuildings] =
    useState<Building[]>([]);

  const [tenants, setTenants] =
    useState<Tenant[]>([]);

  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaving, setIsSaving] =
    useState(false);

  const [error, setError] = useState("");

  const [showModal, setShowModal] =
    useState(false);

  const [viewUnit, setViewUnit] =
    useState<Unit | null>(null);

  const [editingUnit, setEditingUnit] =
    useState<Unit | null>(null);

  const [formData, setFormData] =
    useState({
      building: "",
      tenant: "",
      unit_number: "",
    });

  async function loadUnits() {
    try {
      setIsLoading(true);
      setError("");

      let currentLandlord = landlord;

      if (!currentLandlord) {
        currentLandlord =
          await getCurrentLandlord();

        setLandlord(currentLandlord);

        const buildingData =
          await getBuildings({
            page_size: 1000,
          });

        setBuildings(
          buildingData.results
        );

        const tenantData =
          await getTenants({
            landlord:
              currentLandlord.id,
            page_size: 1000,
          });

        setTenants(
          tenantData.results
        );
      }

      const data = await getUnits({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
      });

      setUnits(data.results);
      setCount(data.count);
    } catch (error: any) {
      console.error(error);

      setError(
        error?.response?.data
          ? JSON.stringify(
              error.response.data,
              null,
              2
            )
          : "Failed to load units."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadUnits();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  function handleSearchChange(
    value: string
  ) {
    setPage(1);
    setSearch(value);
  }

  function openCreateModal() {
    setEditingUnit(null);

    setFormData({
      building: "",
      tenant: "",
      unit_number: "",
    });

    setShowModal(true);
  }

  function openEditModal(unit: Unit) {
    setEditingUnit(unit);

    setFormData({
      building: String(unit.building),
      tenant: unit.tenant
        ? String(unit.tenant)
        : "",
      unit_number: unit.unit_number,
    });

    setShowModal(true);
  }

  async function handleSaveUnit() {
    try {
      setIsSaving(true);

      const payload = {
        building: Number(
          formData.building
        ),
        tenant: formData.tenant
          ? Number(formData.tenant)
          : null,
        unit_number:
          formData.unit_number,
      };

      if (editingUnit) {
        await updateUnit(
          editingUnit.id,
          payload
        );
      } else {
        await createUnit(payload);
      }

      setShowModal(false);

      await loadUnits();
    } catch (error: any) {
      console.error(error);

      alert(
        JSON.stringify(
          error?.response?.data ??
            "Failed to save unit.",
          null,
          2
        )
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteUnit(
    id: number
  ) {
    if (
      !window.confirm(
        "Are you sure you want to delete this unit?"
      )
    ) {
      return;
    }

    try {
      await deleteUnit(id);

      await loadUnits();
    } catch (error: any) {
      console.error(error);

      alert(
        JSON.stringify(
          error?.response?.data ??
            "Failed to delete unit.",
          null,
          2
        )
      );
    }
  }

  return (
    <ProtectedRoute allowedRoles={["LANDLORD"]}>
      <DashboardShell
        title="Units"
        subtitle="Manage your units"
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 whitespace-pre-wrap">
            {error}
          </div>
        )}

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                My Units
              </h3>

              <p className="text-sm text-slate-500">
                Total units: {count}
              </p>
            </div>

            <button
              onClick={openCreateModal}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Add Unit
            </button>
          </div>
        </div>

        <ResourceToolbar
          searchValue={search}
          searchPlaceholder="Search units..."
          onSearchChange={
            handleSearchChange
          }
          onRefresh={loadUnits}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">
            Loading units...
          </p>
        ) : units.length === 0 ? (
          <EmptyState
            title="No units found"
            description="Try changing your search."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">
                      Property
                    </th>

                    <th className="px-4 py-3">
                      Building
                    </th>

                    <th className="px-4 py-3">
                      Unit Number
                    </th>

                    <th className="px-4 py-3">
                      Tenant
                    </th>

                    <th className="px-4 py-3">
                      Created
                    </th>

                    <th className="px-4 py-3">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {units.map((unit) => (
                    <tr
                      key={unit.id}
                      className="border-t border-slate-200"
                    >
                      <td className="px-4 py-3">
                        {
                          unit.property_name
                        }
                      </td>

                      <td className="px-4 py-3">
                        {
                          unit.building_name
                        }
                      </td>

                      <td className="px-4 py-3 font-medium text-slate-900">
                        {
                          unit.unit_number
                        }
                      </td>

                      <td className="px-4 py-3">
                        {unit.tenant_name ||
                          "-"}
                      </td>

                      <td className="px-4 py-3">
                        {new Date(
                          unit.created_at
                        ).toLocaleDateString()}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              setViewUnit(
                                unit
                              )
                            }
                            className="rounded bg-blue-100 px-3 py-1 text-xs text-blue-700"
                          >
                            View
                          </button>

                          <button
                            onClick={() =>
                              openEditModal(
                                unit
                              )
                            }
                            className="rounded bg-amber-100 px-3 py-1 text-xs text-amber-700"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleDeleteUnit(
                                unit.id
                              )
                            }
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

        {/* ADD / EDIT MODAL */}

        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
              <h2 className="mb-4 text-xl font-semibold">
                {editingUnit
                  ? "Edit Unit"
                  : "Add Unit"}
              </h2>

              <div className="space-y-4">
                <select
                  value={
                    formData.building
                  }
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      building:
                        e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value="">
                    Select Building
                  </option>

                  {buildings.map(
                    (building) => (
                      <option
                        key={
                          building.id
                        }
                        value={
                          building.id
                        }
                      >
                        {
                          building.property_name
                        }{" "}
                        -{" "}
                        {building.name}
                      </option>
                    )
                  )}
                </select>

                <select
                  value={
                    formData.tenant
                  }
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      tenant:
                        e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value="">
                    No Tenant
                  </option>

                  {tenants.map(
                    (tenant) => (
                      <option
                        key={
                          tenant.id
                        }
                        value={
                          tenant.id
                        }
                      >
                        {
                          tenant.full_name
                        }
                      </option>
                    )
                  )}
                </select>

                <input
                  type="text"
                  placeholder="Unit Number"
                  value={
                    formData.unit_number
                  }
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      unit_number:
                        e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() =>
                    setShowModal(false)
                  }
                  className="rounded-lg border px-4 py-2"
                >
                  Cancel
                </button>

                <button
                  disabled={isSaving}
                  onClick={
                    handleSaveUnit
                  }
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white"
                >
                  {isSaving
                    ? "Saving..."
                    : "Save"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VIEW MODAL */}

        {viewUnit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">
              <h2 className="mb-4 text-xl font-semibold">
                Unit Details
              </h2>

              <div className="space-y-3">
                <div>
                  <strong>
                    Property:
                  </strong>{" "}
                  {
                    viewUnit.property_name
                  }
                </div>

                <div>
                  <strong>
                    Building:
                  </strong>{" "}
                  {
                    viewUnit.building_name
                  }
                </div>

                <div>
                  <strong>
                    Unit Number:
                  </strong>{" "}
                  {
                    viewUnit.unit_number
                  }
                </div>

                <div>
                  <strong>
                    Tenant:
                  </strong>{" "}
                  {viewUnit.tenant_name ||
                    "-"}
                </div>

                <div>
                  <strong>
                    Created:
                  </strong>{" "}
                  {new Date(
                    viewUnit.created_at
                  ).toLocaleDateString()}
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() =>
                    setViewUnit(
                      null
                    )
                  }
                  className="rounded-lg border px-4 py-2"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}