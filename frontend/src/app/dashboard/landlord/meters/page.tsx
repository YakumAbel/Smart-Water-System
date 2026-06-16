"use client";

import { useEffect, useState } from "react";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import { Pagination } from "@/components/dashboard/Pagination";

import { MeterTable } from "./MeterTable";
import { MeterFormModal } from "./MeterFormModal";
import { MeterViewModal } from "./MeterViewModal";
import { MeterDeleteModal } from "./MeterDeleteModal";

import {
  getCurrentLandlord,
  getMeters,
  getProperties,
  getUnits,
  getTenants,
  createMeter,
  updateMeter,
  deleteMeter,
} from "@/lib/resources";

import type {
  Meter,
  MeterPayload,
  Property,
  Unit,
  Tenant,
} from "@/types/resources";

export default function LandlordMetersPage() {
  const [meters, setMeters] = useState<Meter[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);

  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);

  const [landlordId, setLandlordId] = useState<number>();
  const [landlordName, setLandlordName] = useState("");

  const [search, setSearch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [selectedMeter, setSelectedMeter] =
    useState<Meter | null>(null);

  const [viewOpen, setViewOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [isEditing, setIsEditing] = useState(false);

const emptyForm: MeterPayload = {
  meter_number: "",
  meter_type: "POSTPAID",
  status: "AVAILABLE",

  property: null,
  unit: null,
  tenant: null,

  last_reading: "0",

  installation_date: "",
  latitude: "",
  longitude: "",
};

  const [formData, setFormData] =
    useState<MeterPayload>(emptyForm);
const [status, setStatus] = useState("");
const PAGE_SIZE = 20;

  async function loadData(currentPage = page) {
    try {
      setIsLoading(true);

      const landlord = await getCurrentLandlord();

      setLandlordId(landlord.id);
      setLandlordName(landlord.business_name);

      const [
        meterData,
        propertyData,
        unitData,
        tenantData,
      ] = await Promise.all([
       getMeters({
  landlord: landlord.id,
  page: currentPage,
  page_size: PAGE_SIZE,
  search,
  status,
}),

        getProperties({
          landlord: landlord.id,
          page_size: 500,
        }),

        getUnits({
          page_size: 500,
        }),

        getTenants({
          landlord: landlord.id,
          page_size: 500,
        }),
      ]);

      setMeters(meterData.results);
      setCount(meterData.count);

      setProperties(propertyData.results);
      setUnits(unitData.results);
      setTenants(tenantData.results);
    } catch {
      setError("Failed to load meters.");
    } finally {
      setIsLoading(false);
    }
  }

useEffect(() => {
  loadData();
}, [page, search, status]);

  async function handleCreate() {
    setIsEditing(false);
    setSelectedMeter(null);
    setFormData(emptyForm);
    setFormOpen(true);
  }

async function loadMeters() {
  try {
    setIsLoading(true);

    const landlord = await getCurrentLandlord();

    const data = await getMeters({
      landlord: landlord.id,
      page,
      page_size: PAGE_SIZE,
      search,
      status,
    });

    setMeters(data.results);
    setCount(data.count);
  } catch {
    setError("Failed to load meters.");
  } finally {
    setIsLoading(false);
  }
}

  async function handleEdit(meter: Meter) {
    setSelectedMeter(meter);
    setIsEditing(true);

setFormData({
  meter_number: meter.meter_number,
  meter_type: meter.meter_type,
  status: meter.status,

  property: meter.property,
  unit: meter.unit,
  tenant: meter.tenant,

  last_reading:
    meter.last_reading?.toString() || "0",

  installation_date:
    meter.installation_date || "",

  latitude: meter.latitude || "",
  longitude: meter.longitude || "",
});

    setFormOpen(true);
  }

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    try {
      setSaving(true);

      if (isEditing && selectedMeter) {
        await updateMeter(
          selectedMeter.id,
          formData
        );
      } else {
        await createMeter(formData);
      }

      setFormOpen(false);

      await loadData();
    } catch {
      alert("Failed to save meter.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedMeter) return;

    try {
      setSaving(true);

      await deleteMeter(selectedMeter.id);

      setDeleteOpen(false);

      await loadData();
    } catch {
      alert("Failed to delete meter.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ProtectedRoute allowedRoles={["LANDLORD"]}>
      <DashboardShell
        title="Meters"
        subtitle={
          landlordName
            ? `Meters for ${landlordName}`
            : "My meters"
        }
      >
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

<div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
  <div className="flex items-center justify-between">
    <div>
      <h3 className="text-lg font-semibold text-slate-900">
        My Meters
      </h3>

      <p className="text-sm text-slate-500">
        Total meters: {count}
      </p>
    </div>

    <button
      onClick={handleCreate}
      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
    >
      Add Meter
    </button>
  </div>
</div>

        <ResourceToolbar
  searchValue={search}
  statusValue={status}
  searchPlaceholder="Search meters..."
  statusOptions={[
    { label: "Available", value: "AVAILABLE" },
    { label: "Assigned", value: "ASSIGNED" },
    { label: "Faulty", value: "FAULTY" },
    { label: "Inactive", value: "INACTIVE" },
    { label: "Suspended", value: "SUSPENDED" },
  ]}
  onSearchChange={(value) => {
    setSearch(value);
    setPage(1);
  }}
  onStatusChange={(value) => {
    setStatus(value);
    setPage(1);
  }}
  onRefresh={() => loadData()}
/>

{isLoading ? (
  <p className="text-sm text-slate-500">
    Loading meters...
  </p>
) : meters.length === 0 ? (
  <EmptyState
    title="No meters found"
    description="Try changing your search."
  />
) : (
  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

    <MeterTable
      meters={meters}
      onView={(meter) => {
        setSelectedMeter(meter);
        setViewOpen(true);
      }}
      onEdit={handleEdit}
      onDelete={(meter) => {
        setSelectedMeter(meter);
        setDeleteOpen(true);
      }}
    />

    <Pagination
      count={count}
      page={page}
      pageSize={PAGE_SIZE}
      onPageChange={setPage}
    />

  </div>
)}

        <MeterFormModal
          isOpen={formOpen}
          isEditing={isEditing}
          formData={formData}
          setFormData={setFormData}
          properties={properties}
          units={units}
          tenants={tenants}
          loading={saving}
          onClose={() => setFormOpen(false)}
          onSubmit={handleSubmit}
        />

        <MeterViewModal
          meter={viewOpen ? selectedMeter : null}
          onClose={() => {
            setViewOpen(false);
            setSelectedMeter(null);
          }}
        />

        <MeterDeleteModal
          meter={deleteOpen ? selectedMeter : null}
          loading={saving}
          onDelete={handleDelete}
          onClose={() => {
            setDeleteOpen(false);
            setSelectedMeter(null);
          }}
        />
      </DashboardShell>
    </ProtectedRoute>
  );
}