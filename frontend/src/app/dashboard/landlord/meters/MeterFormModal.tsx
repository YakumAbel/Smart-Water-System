"use client";

import { Meter, MeterPayload, Property, Tenant, Unit } from "@/types/resources";

interface MeterFormModalProps {
  isOpen: boolean;
  isEditing?: boolean;
  formData: MeterPayload;
  properties: Property[];
  units: Unit[];
  tenants: Tenant[];
  loading: boolean;

  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  setFormData: React.Dispatch<React.SetStateAction<MeterPayload>>;
}

export function MeterFormModal({
  isOpen,
  isEditing = false,
  formData,
  properties,
  units,
  tenants,
  loading,
  onClose,
  onSubmit,
  setFormData,
}: MeterFormModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6">

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            {isEditing ? "Edit Meter" : "Add Meter"}
          </h2>

          <button onClick={onClose}>✕</button>
        </div>

        <form
          onSubmit={onSubmit}
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <input
            type="text"
            placeholder="Meter Number"
            value={formData.meter_number}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                meter_number: e.target.value,
              }))
            }
            className="rounded-lg border p-3"
            required
          />
          <input
  type="number"
  step="0.01"
  placeholder="Current Reading"
  value={formData.last_reading || ""}
  onChange={(e) =>
    setFormData((prev) => ({
      ...prev,
      last_reading: e.target.value,
    }))
  }
  className="rounded-lg border p-3"
/>

          <select
            value={formData.meter_type}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                meter_type: e.target.value as "PREPAID" | "POSTPAID",
              }))
            }
            className="rounded-lg border p-3"
          >
            <option value="PREPAID">PREPAID</option>
            <option value="POSTPAID">POSTPAID</option>
          </select>

          <select
            value={formData.status}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                status: e.target.value as any,
              }))
            }
            className="rounded-lg border p-3"
          >
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="ASSIGNED">ASSIGNED</option>
            <option value="FAULTY">FAULTY</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="SUSPENDED">SUSPENDED</option>
          </select>

          <input
            type="date"
            value={formData.installation_date || ""}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                installation_date: e.target.value,
              }))
            }
            className="rounded-lg border p-3"
          />

          <select
            value={formData.property || ""}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                property: e.target.value
  ? Number(e.target.value)
  : null,
              }))
            }
            className="rounded-lg border p-3"
          >
            <option value="">Select Property</option>
            <option value="">No Property</option>

            {properties.map((property) => (
              <option key={property.id} value={property.id}>
                {property.name}
              </option>
            ))}
          </select>

          <select
            value={formData.unit || ""}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                unit: e.target.value
  ? Number(e.target.value)
  : null,
              }))
            }
            className="rounded-lg border p-3"
          >
            <option value="">Select Unit</option>
            <option value="">No Unit</option>

            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.unit_number}
              </option>
            ))}
          </select>

          <select
            value={formData.tenant || ""}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                tenant: e.target.value
  ? Number(e.target.value)
  : null,
              }))
            }
            className="rounded-lg border p-3"
          >
            <option value="">Select Tenant</option>
            <option value="">No Tenant</option>

            {tenants.map((tenant) => (
              <option key={tenant.id} value={tenant.id}>
                {tenant.full_name}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Latitude"
            value={formData.latitude || ""}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                latitude: e.target.value,
              }))
            }
            className="rounded-lg border p-3"
          />

          <input
            type="text"
            placeholder="Longitude"
            value={formData.longitude || ""}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                longitude: e.target.value,
              }))
            }
            className="rounded-lg border p-3"
          />

          <div className="col-span-full flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border px-4 py-2"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white"
            >
              {loading ? "Saving..." : "Save Meter"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}