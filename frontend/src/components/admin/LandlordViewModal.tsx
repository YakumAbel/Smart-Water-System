"use client";

import { Landlord } from "@/types/resources";

interface Props {
  landlord: Landlord;
  onClose: () => void;
}

export function LandlordViewModal({
  landlord,
  onClose,
}: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-2xl rounded-xl bg-white p-6">

        <h2 className="mb-6 text-xl font-semibold">
          Landlord Details
        </h2>

        <div className="space-y-2">

          <p>
            <strong>Business:</strong>{" "}
            {landlord.business_name}
          </p>

          <p>
            <strong>Username:</strong>{" "}
            {landlord.user.username}
          </p>

          <p>
            <strong>Email:</strong>{" "}
            {landlord.contact_email}
          </p>

          <p>
            <strong>Phone:</strong>{" "}
            {landlord.contact_phone}
          </p>

          <p>
            <strong>Status:</strong>{" "}
            {landlord.status}
          </p>

          <p>
            <strong>Address:</strong>{" "}
            {landlord.address || "-"}
          </p>

          <div>
            <strong>Categories</strong>

            <ul className="mt-2 list-disc pl-5">
              {landlord.categories?.map(
                (category) => (
                  <li key={category.id}>
                    {category.name}
                  </li>
                )
              )}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="rounded bg-slate-700 px-4 py-2 text-white"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}