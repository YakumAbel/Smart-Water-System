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
  createProperty,
  updateProperty,
  deleteProperty,
} from "@/lib/resources";
import type { Landlord, Property } from "@/types/resources";

const PAGE_SIZE = 10;

export default function LandlordPropertiesPage() {
  const [landlord, setLandlord] = useState<Landlord | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
const [editingProperty, setEditingProperty] =
  useState<Property | null>(null);

const [isSaving, setIsSaving] = useState(false);

const [viewProperty, setViewProperty] =
  useState<Property | null>(null);

const [formData, setFormData] = useState({
  name: "",
  address: "",
  latitude: "",
  longitude: "",
});

 async function loadProperties() {
  try {
    setIsLoading(true);
    setError("");

    let currentLandlord = landlord;

    if (!currentLandlord) {
      currentLandlord = await getCurrentLandlord();
      setLandlord(currentLandlord);
    }

    const data = await getProperties({
      landlord: currentLandlord.id,
      page,
      page_size: PAGE_SIZE,
      search: search || undefined,
    });

    console.log("Properties Response:", data);

    setProperties(data.results);
    setCount(data.count);
  } catch (error: any) {
    console.error("LOAD PROPERTIES ERROR:", error);

    if (error.response) {
      console.error("Status:", error.response.status);
      console.error("Response Data:", error.response.data);
      console.error("Headers:", error.response.headers);

      setError(
        typeof error.response.data === "string"
          ? error.response.data
          : JSON.stringify(error.response.data, null, 2)
      );
    } else if (error.request) {
      console.error("No Response Received:", error.request);

      setError("Server did not respond.");
    } else {
      console.error("Request Error:", error.message);

      setError(error.message || "Unknown error occurred.");
    }
  } finally {
    setIsLoading(false);
  }
}

  useEffect(() => {
    loadProperties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  function openCreateModal() {
  setEditingProperty(null);

  setFormData({
    name: "",
    address: "",
    latitude: "",
    longitude: "",
  });

  setShowModal(true);
}

function openEditModal(property: Property) {
  setEditingProperty(property);

  setFormData({
    name: property.name,
    address: property.address || "",
    latitude: property.latitude || "",
    longitude: property.longitude || "",
  });

  setShowModal(true);
}

async function handleSaveProperty() {
  try {
    setIsSaving(true);

    if (editingProperty) {
      await updateProperty(editingProperty.id, formData);
    } else {
      await createProperty(formData);
    }

    setShowModal(false);

    await loadProperties();
  } catch {
    alert("Failed to save property.");
  } finally {
    setIsSaving(false);
  }
}

async function handleDeleteProperty(id: number) {
  if (
    !window.confirm(
      "Are you sure you want to delete this property?"
    )
  ) {
    return;
  }

  try {
    await deleteProperty(id);
    await loadProperties();
  } catch {
    alert("Failed to delete property.");
  }
}
  function handleSearchChange(value: string) {
    setPage(1);
    setSearch(value);
  }

  return (
    <ProtectedRoute allowedRoles={["LANDLORD"]}>
      <DashboardShell
        title="Properties"
        subtitle={
          landlord
            ? `Properties for ${landlord.business_name}`
            : "Manage your properties"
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
                My Properties
              </h3>
              <p className="text-sm text-slate-500">
                Total properties: {count}
              </p>
            </div>

<button
  onClick={openCreateModal}
  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
>
  Add Property
</button>
          </div>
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
                    <th className="px-4 py-3">Property Name</th>
                    <th className="px-4 py-3">Address</th>
                    <th className="px-4 py-3">Latitude</th>
                    <th className="px-4 py-3">Longitude</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {properties.map((property) => (
                    <tr key={property.id} className="border-t border-slate-200">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {property.name}
                      </td>
                      <td className="px-4 py-3">{property.address || "-"}</td>
                      <td className="px-4 py-3">{property.latitude || "-"}</td>
                      <td className="px-4 py-3">
                        {property.longitude || "-"}
                      </td>
                      <td className="px-4 py-3">
                        {new Date(property.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
  <div className="flex gap-2">
    <button
      onClick={() => openEditModal(property)}
      className="rounded bg-amber-100 px-3 py-1 text-xs text-amber-700"
    >
      Edit
    </button>

<button
  onClick={() => setViewProperty(property)}
  className="rounded bg-blue-100 px-3 py-1 text-xs text-blue-700"
>
  View
</button>

    <button
      onClick={() => handleDeleteProperty(property.id)}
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

        {showModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
    <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
      <h2 className="mb-4 text-xl font-semibold">
        {editingProperty ? "Edit Property" : "Add Property"}
      </h2>

      <div className="space-y-4">
        <input
          type="text"
          placeholder="Property Name"
          value={formData.name}
          onChange={(e) =>
            setFormData({
              ...formData,
              name: e.target.value,
            })
          }
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
        />

        <textarea
          placeholder="Address"
          value={formData.address}
          onChange={(e) =>
            setFormData({
              ...formData,
              address: e.target.value,
            })
          }
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
        />

        <input
          type="text"
          placeholder="Latitude"
          value={formData.latitude}
          onChange={(e) =>
            setFormData({
              ...formData,
              latitude: e.target.value,
            })
          }
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
        />

        <input
          type="text"
          placeholder="Longitude"
          value={formData.longitude}
          onChange={(e) =>
            setFormData({
              ...formData,
              longitude: e.target.value,
            })
          }
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={() => setShowModal(false)}
          className="rounded-lg border px-4 py-2"
        >
          Cancel
        </button>

        <button
          disabled={isSaving}
          onClick={handleSaveProperty}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white"
        >
          {isSaving ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  </div>
)}
{viewProperty && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
    <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">
          Property Details
        </h2>

        <button
          onClick={() => setViewProperty(null)}
          className="text-slate-500 hover:text-slate-700"
        >
          ✕
        </button>
      </div>

      <div className="grid gap-4">
        <div>
          <p className="text-xs uppercase text-slate-500">
            Property Name
          </p>
          <p className="font-medium text-slate-900">
            {viewProperty.name}
          </p>
        </div>

        <div>
          <p className="text-xs uppercase text-slate-500">
            Address
          </p>
          <p className="text-slate-900">
            {viewProperty.address || "N/A"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs uppercase text-slate-500">
              Latitude
            </p>
            <p className="text-slate-900">
              {viewProperty.latitude || "N/A"}
            </p>
          </div>

          <div>
            <p className="text-xs uppercase text-slate-500">
              Longitude
            </p>
            <p className="text-slate-900">
              {viewProperty.longitude || "N/A"}
            </p>
          </div>
        </div>

        <div>
          <p className="text-xs uppercase text-slate-500">
            Created Date
          </p>
          <p className="text-slate-900">
            {new Date(
              viewProperty.created_at
            ).toLocaleString()}
          </p>
        </div>

        <div>
          <p className="text-xs uppercase text-slate-500">
            Property ID
          </p>
          <p className="text-slate-900">
            #{viewProperty.id}
          </p>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          onClick={() => setViewProperty(null)}
          className="rounded-lg bg-slate-700 px-4 py-2 text-white hover:bg-slate-800"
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
