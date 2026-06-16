"use client";

import { Meter } from "@/types/resources";

interface Props {
  meter: Meter | null;
  onClose: () => void;
}

export function MeterViewModal({ meter, onClose }: Props) {
  if (!meter) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-2xl rounded-xl bg-white p-6">

        <div className="mb-6 flex justify-between">
          <h2 className="text-xl font-semibold">
            Meter Details
          </h2>

          <button onClick={onClose}>✕</button>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><strong>Meter Number</strong><p>{meter.meter_number}</p></div>
          <div><strong>Type</strong><p>{meter.meter_type}</p></div>
          <div><strong>Status</strong><p>{meter.status}</p></div>
          <div><strong>Property</strong><p>{meter.property_name}</p></div>
          <div><strong>Unit</strong><p>{meter.unit_number}</p></div>
          <div><strong>Tenant</strong><p>{meter.tenant_name}</p></div>
          <div><strong>Last Reading</strong><p>{meter.last_reading}</p></div>
          <div><strong>Installed</strong><p>{meter.installation_date}</p></div>
        </div>
      </div>
    </div>
  );
}