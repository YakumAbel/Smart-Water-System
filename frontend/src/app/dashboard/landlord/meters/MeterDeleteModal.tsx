"use client";

import { Meter } from "@/types/resources";

interface Props {
  meter: Meter | null;
  loading: boolean;
  onDelete: () => void;
  onClose: () => void;
}

export function MeterDeleteModal({
  meter,
  loading,
  onDelete,
  onClose,
}: Props) {
  if (!meter) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">

      <div className="w-full max-w-md rounded-xl bg-white p-6">
        <h2 className="mb-4 text-xl font-semibold text-red-600">
          Delete Meter
        </h2>

        <p className="mb-6">
          Delete meter <strong>{meter.meter_number}</strong>?
        </p>

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-lg border px-4 py-2"
          >
            Cancel
          </button>

          <button
            onClick={onDelete}
            disabled={loading}
            className="rounded-lg bg-red-600 px-4 py-2 text-white"
          >
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}