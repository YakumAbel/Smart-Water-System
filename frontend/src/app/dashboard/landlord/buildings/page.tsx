"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";

import {
  getCurrentLandlord,
  getProperties,
  getBuildings,
  createBuilding,
  updateBuilding,
  deleteBuilding,
} from "@/lib/resources";

import type {
  Landlord,
  Property,
  Building,
} from "@/types/resources";

const PAGE_SIZE = 10;

export default function LandlordBuildingsPage() {
  const [landlord, setLandlord] =
    useState<Landlord | null>(null);

  const [properties, setProperties] =
    useState<Property[]>([]);

  const [buildings, setBuildings] =
    useState<Building[]>([]);

  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [error, setError] = useState("");

  const [showModal, setShowModal] =
    useState(false);

  const [viewBuilding, setViewBuilding] =
    useState<Building | null>(null);

  const [editingBuilding, setEditingBuilding] =
    useState<Building | null>(null);

  const [formData, setFormData] = useState({
    property: "",
    name: "",
  });

  async function loadBuildings() {
    try {
      setIsLoading(true);
      setError("");

      let currentLandlord = landlord;

      if (!currentLandlord) {
        currentLandlord =
          await getCurrentLandlord();

        setLandlord(currentLandlord);

        const propertyData =
          await getProperties({
            landlord: currentLandlord.id,
            page_size: 1000,
          });

        setProperties(propertyData.results);
      }

      const data = await getBuildings({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
      });

      setBuildings(data.results);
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
          : "Failed to load buildings."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadBuildings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  function handleSearchChange(value: string) {
    setPage(1);
    setSearch(value);
  }

  function openCreateModal() {
    setEditingBuilding(null);

    setFormData({
      property: "",
      name: "",
    });

    setShowModal(true);
  }

  function openEditModal(
    building: Building
  ) {
    setEditingBuilding(building);

    setFormData({
      property: String(building.property),
      name: building.name,
    });

    setShowModal(true);
  }

  async function handleSaveBuilding() {
    try {
      setIsSaving(true);

      const payload = {
        property: Number(formData.property),
        name: formData.name,
      };

      if (editingBuilding) {
        await updateBuilding(
          editingBuilding.id,
          payload
        );
      } else {
        await createBuilding(payload);
      }

      setShowModal(false);

      await loadBuildings();
    } catch (error: any) {
      console.error(error);

      alert(
        JSON.stringify(
          error?.response?.data ??
            "Failed to save building.",
          null,
          2
        )
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteBuilding(
    id: number
  ) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this building?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteBuilding(id);

      await loadBuildings();
    } catch (error: any) {
      console.error(error);

      alert(
        JSON.stringify(
          error?.response?.data ??
            "Failed to delete building.",
          null,
          2
        )
      );
    }
  }

  return (
    <ProtectedRoute allowedRoles={["LANDLORD"]}>
      <DashboardShell
        title="Buildings"
        subtitle="Manage your buildings"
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
                My Buildings
              </h3>

              <p className="text-sm text-slate-500">
                Total buildings: {count}
              </p>
            </div>

            <button
              onClick={openCreateModal}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Add Building
            </button>
          </div>
        </div>

        <ResourceToolbar
          searchValue={search}
          searchPlaceholder="Search buildings..."
          onSearchChange={
            handleSearchChange
          }
          onRefresh={loadBuildings}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">
            Loading buildings...
          </p>
        ) : buildings.length === 0 ? (
          <EmptyState
            title="No buildings found"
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
                      Building Name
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
                  {buildings.map(
                    (building) => (
                      <tr
                        key={building.id}
                        className="border-t border-slate-200"
                      >
                        <td className="px-4 py-3">
                          {
                            building.property_name
                          }
                        </td>

                        <td className="px-4 py-3 font-medium text-slate-900">
                          {building.name}
                        </td>

                        <td className="px-4 py-3">
                          {new Date(
                            building.created_at
                          ).toLocaleDateString()}
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                setViewBuilding(
                                  building
                                )
                              }
                              className="rounded bg-blue-100 px-3 py-1 text-xs text-blue-700"
                            >
                              View
                            </button>

                            <button
                              onClick={() =>
                                openEditModal(
                                  building
                                )
                              }
                              className="rounded bg-amber-100 px-3 py-1 text-xs text-amber-700"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() =>
                                handleDeleteBuilding(
                                  building.id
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
                  )}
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

        {/* CREATE / EDIT MODAL */}

        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
              <h2 className="mb-4 text-xl font-semibold">
                {editingBuilding
                  ? "Edit Building"
                  : "Add Building"}
              </h2>

              <div className="space-y-4">
                <select
                  value={formData.property}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      property:
                        e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value="">
                    Select Property
                  </option>

                  {properties.map(
                    (property) => (
                      <option
                        key={property.id}
                        value={
                          property.id
                        }
                      >
                        {property.name}
                      </option>
                    )
                  )}
                </select>

                <input
                  type="text"
                  placeholder="Building Name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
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
                    handleSaveBuilding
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

        {viewBuilding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
              <h2 className="mb-4 text-xl font-semibold">
                Building Details
              </h2>

              <div className="space-y-3">
                <div>
                  <strong>
                    Property:
                  </strong>{" "}
                  {
                    viewBuilding.property_name
                  }
                </div>

                <div>
                  <strong>
                    Building Name:
                  </strong>{" "}
                  {viewBuilding.name}
                </div>

                <div>
                  <strong>
                    Created:
                  </strong>{" "}
                  {new Date(
                    viewBuilding.created_at
                  ).toLocaleDateString()}
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() =>
                    setViewBuilding(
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