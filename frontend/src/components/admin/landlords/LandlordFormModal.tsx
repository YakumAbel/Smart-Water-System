"use client";

import { useState } from "react";

import {
  BillingCategory,
  Landlord,
} from "@/types/resources";

import {
  createLandlord,
  updateLandlord,
} from "@/lib/resources";
type LandlordStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "SUSPENDED";
interface Props {
  landlord?: Landlord | null;
  categories: BillingCategory[];
  onClose: () => void;
  onSuccess: () => void;
}

export function LandlordFormModal({
  landlord,
  categories,
  onClose,
  onSuccess,
}: Props) {
  const isEditing = !!landlord;

  const [isSaving, setIsSaving] =
    useState(false);

  const [form, setForm] = useState({
    username: "",
    password: "",

    first_name:
      landlord?.user?.first_name || "",

    last_name:
      landlord?.user?.last_name || "",

    email:
      landlord?.user?.email || "",

    business_name:
      landlord?.business_name || "",

    contact_phone:
      landlord?.contact_phone || "",

    contact_email:
      landlord?.contact_email || "",

    address:
      landlord?.address || "",

    status:
      landlord?.status || "ACTIVE",

    categories:
      landlord?.categories?.map(
        (c) => c.id
      ) || [],
  });

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    try {
      setIsSaving(true);

      if (isEditing && landlord) {
        await updateLandlord(
          landlord.id,
          {
            business_name:
              form.business_name,

            contact_phone:
              form.contact_phone,

            contact_email:
              form.contact_email,

            address:
              form.address,

            status:
              form.status as
                | "ACTIVE"
                | "INACTIVE"
                | "SUSPENDED",

            categories:
              form.categories,
          }
        );
      } else {
        await createLandlord({
          username: form.username,
          password: form.password,

          first_name:
            form.first_name,

          last_name:
            form.last_name,

          email:
            form.email,

          business_name:
            form.business_name,

          contact_phone:
            form.contact_phone,

          contact_email:
            form.contact_email,

          address:
            form.address,

          categories:
            form.categories,
        });
      }

      onSuccess();
      onClose();
    } finally {
      setIsSaving(false);
    }
  }

  function toggleCategory(
    categoryId: number
  ) {
    const exists =
      form.categories.includes(
        categoryId
      );

    if (exists) {
      setForm({
        ...form,
        categories:
          form.categories.filter(
            (id) =>
              id !== categoryId
          ),
      });
    } else {
      setForm({
        ...form,
        categories: [
          ...form.categories,
          categoryId,
        ],
      });
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6">

        <h2 className="mb-6 text-xl font-semibold">
          {isEditing
            ? "Edit Landlord"
            : "Add Landlord"}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          {!isEditing && (
            <>
              <input
                placeholder="Username"
                className="w-full rounded border p-3"
                value={form.username}
                onChange={(e) =>
                  setForm({
                    ...form,
                    username:
                      e.target.value,
                  })
                }
                required
              />

              <input
                type="password"
                placeholder="Password"
                className="w-full rounded border p-3"
                value={form.password}
                onChange={(e) =>
                  setForm({
                    ...form,
                    password:
                      e.target.value,
                  })
                }
                required
              />
            </>
          )}

          <input
            placeholder="First Name"
            className="w-full rounded border p-3"
            value={form.first_name}
            onChange={(e) =>
              setForm({
                ...form,
                first_name:
                  e.target.value,
              })
            }
          />

          <input
            placeholder="Last Name"
            className="w-full rounded border p-3"
            value={form.last_name}
            onChange={(e) =>
              setForm({
                ...form,
                last_name:
                  e.target.value,
              })
            }
          />

          <input
            placeholder="Email"
            className="w-full rounded border p-3"
            value={form.email}
            onChange={(e) =>
              setForm({
                ...form,
                email:
                  e.target.value,
              })
            }
          />

          <input
            placeholder="Business Name"
            className="w-full rounded border p-3"
            value={form.business_name}
            onChange={(e) =>
              setForm({
                ...form,
                business_name:
                  e.target.value,
              })
            }
            required
          />

          <input
            placeholder="Phone"
            className="w-full rounded border p-3"
            value={form.contact_phone}
            onChange={(e) =>
              setForm({
                ...form,
                contact_phone:
                  e.target.value,
              })
            }
            required
          />

          <input
            placeholder="Contact Email"
            className="w-full rounded border p-3"
            value={
              form.contact_email
            }
            onChange={(e) =>
              setForm({
                ...form,
                contact_email:
                  e.target.value,
              })
            }
          />

          <textarea
            placeholder="Address"
            className="w-full rounded border p-3"
            value={form.address}
            onChange={(e) =>
              setForm({
                ...form,
                address:
                  e.target.value,
              })
            }
          />

          {isEditing && (
            <select
              className="w-full rounded border p-3"
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status:
                   (landlord?.status as LandlordStatus) ||
    "ACTIVE",
                })
              }
            >
              <option value="ACTIVE">
                Active
              </option>

              <option value="INACTIVE">
                Inactive
              </option>

              <option value="SUSPENDED">
                Suspended
              </option>
            </select>
          )}

          <div>
            <h3 className="mb-2 font-medium">
              Billing Categories
            </h3>

            <div className="grid grid-cols-2 gap-2">
              {categories.map(
                (category) => (
                  <label
                    key={category.id}
                    className="flex items-center gap-2 rounded border p-2"
                  >
                    <input
                      type="checkbox"
                      checked={form.categories.includes(
                        category.id
                      )}
                      onChange={() =>
                        toggleCategory(
                          category.id
                        )
                      }
                    />

                    {category.name}
                  </label>
                )
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded border px-4 py-2"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="rounded bg-blue-600 px-4 py-2 text-white"
            >
              {isSaving
                ? "Saving..."
                : isEditing
                ? "Update"
                : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}