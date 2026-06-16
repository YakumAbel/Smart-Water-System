"use client";

import { Meter } from "@/types/resources";

interface Props {
  meters: Meter[];
  onView: (meter: Meter) => void;
  onEdit: (meter: Meter) => void;
  onDelete: (meter: Meter) => void;
}

export function MeterTable({
  meters,
  onView,
  onEdit,
  onDelete,
}: Props) {
return (
  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">

        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-4 py-3">Meter</th>
            <th className="px-4 py-3">Property</th>
            <th className="px-4 py-3">Unit</th>
            <th className="px-4 py-3">Tenant</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Reading</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>

        <tbody>
          {meters.map((meter) => (
            <tr
              key={meter.id}
              className="border-t border-slate-200"
            >
              <td className="px-4 py-3 font-medium text-slate-900">
                {meter.meter_number}
              </td>

              <td className="px-4 py-3">
                {meter.property_name || "-"}
              </td>

              <td className="px-4 py-3">
                {meter.unit_number || "-"}
              </td>

              <td className="px-4 py-3">
                {meter.tenant_name || "-"}
              </td>

              <td className="px-4 py-3">
                {meter.meter_type}
              </td>

              <td className="px-4 py-3">
                <span
                  className={`rounded px-2 py-1 text-xs font-medium ${
                    meter.status === "AVAILABLE"
                      ? "bg-green-100 text-green-700"
                      : meter.status === "ASSIGNED"
                      ? "bg-blue-100 text-blue-700"
                      : meter.status === "FAULTY"
                      ? "bg-red-100 text-red-700"
                      : meter.status === "SUSPENDED"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {meter.status}
                </span>
              </td>

              <td className="px-4 py-3">
                {meter.last_reading}
              </td>

              <td className="px-4 py-3">
                <div className="flex gap-2">

                  <button
                    onClick={() => onView(meter)}
                    className="rounded bg-blue-100 px-3 py-1 text-xs text-blue-700"
                  >
                    View
                  </button>

                  <button
                    onClick={() => onEdit(meter)}
                    className="rounded bg-amber-100 px-3 py-1 text-xs text-amber-700"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => onDelete(meter)}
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
  </div>
);
}