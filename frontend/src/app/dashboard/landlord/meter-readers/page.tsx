"use client";

import { useEffect, useState } from "react";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";

import {
  getCurrentLandlord,
  getMeterReaderProfiles,
  getMeterReaderAssignments,
  getMeters,
  createMeterReader,
  createMeterReaderAssignment,
  deleteMeterReaderAssignment,
} from "@/lib/resources";

import type {
  Landlord,
  Meter,
  MeterReaderProfile,
  MeterReaderAssignment,
} from "@/types/resources";

const PAGE_SIZE = 10;

export default function LandlordMeterReadersPage() {
  const [landlord, setLandlord] =
    useState<Landlord | null>(null);

  const [meterReaders, setMeterReaders] =
    useState<MeterReaderProfile[]>([]);

  const [assignments, setAssignments] =
    useState<MeterReaderAssignment[]>([]);

  const [meters, setMeters] =
    useState<Meter[]>([]);

  const [count, setCount] =
    useState(0);

  const [page, setPage] =
    useState(1);

  const [search, setSearch] =
    useState("");

  const [status, setStatus] =
    useState("");

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [showCreateModal, setShowCreateModal] =
    useState(false);

  const [showAssignModal, setShowAssignModal] =
    useState(false);

  const [selectedReader, setSelectedReader] =
    useState<MeterReaderProfile | null>(null);

  const [formError, setFormError] =
    useState("");

  const [isSaving, setIsSaving] =
    useState(false);

  const [readerForm, setReaderForm] =
    useState({
      username: "",
      password: "",
      full_name: "",
      phone_number: "",
      email: "",
    });

  const [assignmentForm, setAssignmentForm] =
    useState({
      meter_reader: 0,
      meter: 0,
    });

  async function loadData() {
    try {
      setIsLoading(true);

      let currentLandlord = landlord;

      if (!currentLandlord) {
        currentLandlord =
          await getCurrentLandlord();

        setLandlord(currentLandlord);
      }

      const readersResponse =
        await getMeterReaderProfiles({
          landlord: currentLandlord.id,
          page,
          page_size: PAGE_SIZE,
          search,
          status,
        });

      setMeterReaders(
        readersResponse.results
      );

      setCount(
        readersResponse.count
      );

      const assignmentsResponse =
        await getMeterReaderAssignments({
          page_size: 500,
        });

      setAssignments(
        assignmentsResponse.results
      );

      const metersResponse =
        await getMeters({
          landlord: currentLandlord.id,
          page_size: 500,
        });

      setMeters(
        metersResponse.results
      );
    } catch {
      setError(
        "Failed to load meter readers."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadData();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, status]);

  function handleSearchChange(
    value: string
  ) {
    setSearch(value);
    setPage(1);
  }

  function handleStatusChange(
    value: string
  ) {
    setStatus(value);
    setPage(1);
  }
    function openCreateModal() {
    setReaderForm({
      username: "",
      password: "",
      full_name: "",
      phone_number: "",
      email: "",
    });

    setFormError("");
    setShowCreateModal(true);
  }

  async function handleCreateMeterReader() {
    try {
      setIsSaving(true);
      setFormError("");

      await createMeterReader({
        username:
          readerForm.username,
        password:
          readerForm.password,
        full_name:
          readerForm.full_name,
        phone_number:
          readerForm.phone_number,
        email:
          readerForm.email,
      });

      setShowCreateModal(false);

      await loadData();
    } catch (error: any) {
      setFormError(
        JSON.stringify(
          error?.response?.data,
          null,
          2
        )
      );
    } finally {
      setIsSaving(false);
    }
  }

  function openAssignModal(
    reader: MeterReaderProfile
  ) {
    setSelectedReader(reader);

    setAssignmentForm({
      meter_reader: reader.id,
      meter: 0,
    });

    setShowAssignModal(true);
  }

  async function handleAssignMeter() {
    try {
      setIsSaving(true);

      await createMeterReaderAssignment({
        meter_reader:
          assignmentForm.meter_reader,
        meter:
          assignmentForm.meter,
      });

      const assignmentsResponse =
        await getMeterReaderAssignments({
          page_size: 500,
        });

      setAssignments(
        assignmentsResponse.results
      );

      alert(
        "Meter assigned successfully."
      );
    } catch (error: any) {
      alert(
        JSON.stringify(
          error?.response?.data,
          null,
          2
        )
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRemoveAssignment(
    assignmentId: number
  ) {
    if (
      !window.confirm(
        "Remove this assignment?"
      )
    ) {
      return;
    }

    try {
      await deleteMeterReaderAssignment(
        assignmentId
      );

      const assignmentsResponse =
        await getMeterReaderAssignments({
          page_size: 500,
        });

      setAssignments(
        assignmentsResponse.results
      );
    } catch (error: any) {
      alert(
        JSON.stringify(
          error?.response?.data,
          null,
          2
        )
      );
    }
  }

  const activeReaders =
    meterReaders.filter(
      (reader) =>
        reader.status ===
        "ACTIVE"
    ).length;

  const suspendedReaders =
    meterReaders.filter(
      (reader) =>
        reader.status ===
        "SUSPENDED"
    ).length;

  const totalAssignments =
    assignments.length;

  const availableMeters =
    meters.filter(
      (meter) =>
        !assignments.some(
          (assignment) =>
            assignment.meter ===
            meter.id
        )
    );

  const statusOptions = [
    {
      label: "Active",
      value: "ACTIVE",
    },
    {
      label: "Inactive",
      value: "INACTIVE",
    },
    {
      label: "Suspended",
      value: "SUSPENDED",
    },
  ];
    return (
    <ProtectedRoute
      allowedRoles={["LANDLORD"]}
    >
      <DashboardShell
        title="Meter Readers"
        subtitle={
          landlord
            ? `Manage meter readers for ${landlord.business_name}`
            : "Manage meter readers"
        }
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 grid gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Total Readers
            </p>

            <p className="mt-2 text-2xl font-bold text-slate-900">
              {count}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Active Readers
            </p>

            <p className="mt-2 text-2xl font-bold text-green-700">
              {activeReaders}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Suspended
            </p>

            <p className="mt-2 text-2xl font-bold text-red-700">
              {suspendedReaders}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Assigned Meters
            </p>

            <p className="mt-2 text-2xl font-bold text-blue-700">
              {totalAssignments}
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Meter Reader List
              </h3>

              <p className="text-sm text-slate-500">
                Create and manage meter readers
              </p>
            </div>

            <button
              onClick={openCreateModal}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Create Meter Reader
            </button>
          </div>
        </div>

        <ResourceToolbar
          searchValue={search}
          statusValue={status}
          statusOptions={statusOptions}
          searchPlaceholder="Search meter readers..."
          onSearchChange={
            handleSearchChange
          }
          onStatusChange={
            handleStatusChange
          }
          onRefresh={loadData}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">
            Loading meter readers...
          </p>
        ) : meterReaders.length === 0 ? (
          <EmptyState
            title="No Meter Readers"
            description="Create your first meter reader."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">
                      Full Name
                    </th>

                    <th className="px-4 py-3">
                      Username
                    </th>

                    <th className="px-4 py-3">
                      Phone
                    </th>

                    <th className="px-4 py-3">
                      Email
                    </th>

                    <th className="px-4 py-3">
                      Status
                    </th>

                    <th className="px-4 py-3">
                      Assigned Meters
                    </th>

                    <th className="px-4 py-3">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {meterReaders.map(
                    (reader) => {
                      const readerAssignments =
                        assignments.filter(
                          (assignment) =>
                            assignment.meter_reader ===
                            reader.id
                        );

                      return (
                        <tr
                          key={reader.id}
                          className="border-t border-slate-200"
                        >
                          <td className="px-4 py-3 font-medium">
                            {
                              reader.full_name
                            }
                          </td>

                          <td className="px-4 py-3">
                            {
                              reader.user
                                ?.username
                            }
                          </td>

                          <td className="px-4 py-3">
                            {
                              reader.phone_number
                            }
                          </td>

                          <td className="px-4 py-3">
                            {reader.email}
                          </td>

                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${
                                reader.status ===
                                "ACTIVE"
                                  ? "bg-green-100 text-green-700"
                                  : reader.status ===
                                    "SUSPENDED"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {
                                reader.status
                              }
                            </span>
                          </td>

                          <td className="px-4 py-3">
                            {
                              readerAssignments.length
                            }
                          </td>

                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() =>
                                  openAssignModal(
                                    reader
                                  )
                                }
                                className="rounded bg-blue-100 px-3 py-1 text-xs text-blue-700"
                              >
                                Assign
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              count={count}
              page={page}
              pageSize={PAGE_SIZE}
              onPageChange={
                setPage
              }
            />
          </div>
        )}

                {/* CREATE METER READER MODAL */}

        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold">
                  Create Meter Reader
                </h2>

                <button
                  onClick={() =>
                    setShowCreateModal(false)
                  }
                  className="rounded-lg border px-3 py-1"
                >
                  Close
                </button>
              </div>

              {formError && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <pre className="whitespace-pre-wrap">
                    {formError}
                  </pre>
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Username
                  </label>

                  <input
                    type="text"
                    value={
                      readerForm.username
                    }
                    onChange={(e) =>
                      setReaderForm({
                        ...readerForm,
                        username:
                          e.target.value,
                      })
                    }
                    className="w-full rounded-lg border px-3 py-2"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Password
                  </label>

                  <input
                    type="password"
                    value={
                      readerForm.password
                    }
                    onChange={(e) =>
                      setReaderForm({
                        ...readerForm,
                        password:
                          e.target.value,
                      })
                    }
                    className="w-full rounded-lg border px-3 py-2"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Full Name
                  </label>

                  <input
                    type="text"
                    value={
                      readerForm.full_name
                    }
                    onChange={(e) =>
                      setReaderForm({
                        ...readerForm,
                        full_name:
                          e.target.value,
                      })
                    }
                    className="w-full rounded-lg border px-3 py-2"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Phone Number
                  </label>

                  <input
                    type="text"
                    value={
                      readerForm.phone_number
                    }
                    onChange={(e) =>
                      setReaderForm({
                        ...readerForm,
                        phone_number:
                          e.target.value,
                      })
                    }
                    className="w-full rounded-lg border px-3 py-2"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1 block text-sm font-medium">
                    Email
                  </label>

                  <input
                    type="email"
                    value={
                      readerForm.email
                    }
                    onChange={(e) =>
                      setReaderForm({
                        ...readerForm,
                        email:
                          e.target.value,
                      })
                    }
                    className="w-full rounded-lg border px-3 py-2"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() =>
                    setShowCreateModal(false)
                  }
                  className="rounded-lg border px-4 py-2"
                >
                  Cancel
                </button>

                <button
                  disabled={isSaving}
                  onClick={
                    handleCreateMeterReader
                  }
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white"
                >
                  {isSaving
                    ? "Saving..."
                    : "Create Meter Reader"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ASSIGNMENT MODAL */}

        {showAssignModal &&
          selectedReader && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
              <div className="w-full max-w-4xl rounded-xl bg-white p-6 shadow-xl">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">
                      Assign Meters
                    </h2>

                    <p className="text-sm text-slate-500">
                      {
                        selectedReader.full_name
                      }
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      setShowAssignModal(
                        false
                      )
                    }
                    className="rounded-lg border px-3 py-1"
                  >
                    Close
                  </button>
                </div>

                <div className="mb-6 rounded-xl border border-slate-200 p-4">
                  <h3 className="mb-3 font-semibold">
                    Assign New Meter
                  </h3>

                  <div className="flex gap-3">
                    <select
                      value={
                        assignmentForm.meter
                      }
                      onChange={(e) =>
                        setAssignmentForm({
                          ...assignmentForm,
                          meter:
                            Number(
                              e.target
                                .value
                            ),
                        })
                      }
                      className="flex-1 rounded-lg border px-3 py-2"
                    >
                      <option value={0}>
                        Select Meter
                      </option>

                      {availableMeters.map(
                        (meter) => (
                          <option
                            key={
                              meter.id
                            }
                            value={
                              meter.id
                            }
                          >
                            {
                              meter.meter_number
                            }
                            {" - "}
                            {
                              meter.tenant_name
                            }
                          </option>
                        )
                      )}
                    </select>

                    <button
                      disabled={
                        !assignmentForm.meter
                      }
                      onClick={
                        handleAssignMeter
                      }
                      className="rounded-lg bg-blue-600 px-4 py-2 text-white"
                    >
                      Assign
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 font-semibold">
                    Assigned Meters
                  </h3>

                  <div className="overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-4 py-3">
                            Meter Number
                          </th>

                          <th className="px-4 py-3">
                            Assigned At
                          </th>

                          <th className="px-4 py-3">
                            Actions
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {assignments
                          .filter(
                            (assignment) =>
                              assignment.meter_reader ===
                              selectedReader.id
                          )
                          .map(
                            (
                              assignment
                            ) => (
                              <tr
                                key={
                                  assignment.id
                                }
                                className="border-t"
                              >
                                <td className="px-4 py-3">
                                  {
                                    assignment.meter_number
                                  }
                                </td>

                                <td className="px-4 py-3">
                                  {new Date(
                                    assignment.assigned_at
                                  ).toLocaleString()}
                                </td>

                                <td className="px-4 py-3">
                                  <button
                                    onClick={() =>
                                      handleRemoveAssignment(
                                        assignment.id
                                      )
                                    }
                                    className="rounded bg-red-100 px-3 py-1 text-xs text-red-700"
                                  >
                                    Remove
                                  </button>
                                </td>
                              </tr>
                            )
                          )}

                        {assignments.filter(
                          (
                            assignment
                          ) =>
                            assignment.meter_reader ===
                            selectedReader.id
                        ).length ===
                          0 && (
                          <tr>
                            <td
                              colSpan={3}
                              className="px-4 py-6 text-center text-slate-500"
                            >
                              No assigned meters.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

      </DashboardShell>
    </ProtectedRoute>
  );
}