"use client";

import { deleteLandlord } from "@/lib/resources";
import { Landlord } from "@/types/resources";

interface Props {
  landlord: Landlord;
  onClose: () => void;
  onSuccess: () => void;
}

export function DeleteLandlordModal({
  landlord,
  onClose,
  onSuccess,
}: Props) {

  async function handleConfirm() {
    await deleteLandlord(
      landlord.id
    );

    onSuccess();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="rounded-xl bg-white p-6 w-full max-w-md">

        <h2 className="text-lg font-semibold">
          Delete Landlord
        </h2>

        <p className="mt-4">
          Delete
          {" "}
          <strong>
            {landlord.business_name}
          </strong>
          ?
        </p>

        <div className="mt-6 flex justify-end gap-2">

          <button
            onClick={onClose}
            className="rounded border px-4 py-2"
          >
            Cancel
          </button>

          <button
            onClick={handleConfirm}
            className="rounded bg-red-600 px-4 py-2 text-white"
          >
            Delete
          </button>

        </div>
      </div>
    </div>
  );
}