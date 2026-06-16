"use client";

import { FormEvent, useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getCurrentMeterReaderProfile } from "@/lib/meterReader";
import {
  createMeterReading,
  getBillingPeriods,
  getMeterReaderAssignments,
} from "@/lib/resources";
import { useAuthStore } from "@/store/authStore";
import type {
  BillingPeriod,
  MeterReaderAssignment,
  MeterReaderProfile,
} from "@/types/resources";

export default function MeterReaderSubmitReadingPage() {
  const { user } = useAuthStore();

  const [profile, setProfile] = useState<MeterReaderProfile | null>(null);
  const [assignments, setAssignments] = useState<MeterReaderAssignment[]>([]);
  const [billingPeriods, setBillingPeriods] = useState<BillingPeriod[]>([]);

  const [meterId, setMeterId] = useState("");
  const [billingPeriodId, setBillingPeriodId] = useState("");
  const [currentReading, setCurrentReading] = useState("");
  const [anomalyNote, setAnomalyNote] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  async function loadFormData() {
    try {
      setIsLoading(true);
      setError("");

      const currentProfile = await getCurrentMeterReaderProfile(user);
      setProfile(currentProfile);

      if (!currentProfile) {
        setError("Meter reader profile was not found for this user.");
        return;
      }

      const [assignmentData, periodData] = await Promise.all([
        getMeterReaderAssignments({
          meter_reader: currentProfile.id,
          page_size: 100,
        }),
        getBillingPeriods({
          status: "OPEN",
          page_size: 100,
        }),
      ]);

      setAssignments(assignmentData.results);
      setBillingPeriods(periodData.results);

      if (assignmentData.results.length > 0) {
        setMeterId(String(assignmentData.results[0].meter));
      }

      if (periodData.results.length > 0) {
        setBillingPeriodId(String(periodData.results[0].id));
      }
    } catch {
      setError("Failed to load meter reading form data.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadFormData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      setError("");
      setSuccess("");

      if (!meterId || !billingPeriodId || !currentReading) {
        setError("Please select a meter, billing period, and enter a reading.");
        return;
      }

      await createMeterReading({
        meter: Number(meterId),
        billing_period: Number(billingPeriodId),
        current_reading: currentReading,
        anomaly_note: anomalyNote.trim() || null,
      });

      setSuccess("Meter reading submitted successfully.");
      setCurrentReading("");
      setAnomalyNote("");
    } catch (error: any) {
      const message =
        error?.response?.data?.detail ||
        error?.response?.data?.current_reading?.[0] ||
        error?.response?.data?.meter?.[0] ||
        error?.response?.data?.billing_period?.[0] ||
        "Failed to submit meter reading.";

      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <ProtectedRoute allowedRoles={["METER_READER"]}>
      <DashboardShell
        title="Submit Reading"
        subtitle={
          profile
            ? `Submit meter reading as ${profile.full_name}`
            : "Submit assigned meter reading"
        }
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading form...</p>
        ) : (
          <div className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Assigned Meter
                </label>
                <select
                  value={meterId}
                  onChange={(event) => setMeterId(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                >
                  <option value="">Select meter</option>

                  {assignments.map((assignment) => (
                    <option key={assignment.id} value={assignment.meter}>
                      {assignment.meter_number}
                    </option>
                  ))}
                </select>

                {assignments.length === 0 && (
                  <p className="mt-1 text-xs text-red-500">
                    No assigned meters found.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Billing Period
                </label>
                <select
                  value={billingPeriodId}
                  onChange={(event) => setBillingPeriodId(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                >
                  <option value="">Select billing period</option>

                  {billingPeriods.map((period) => (
                    <option key={period.id} value={period.id}>
                      {period.name} ({period.status})
                    </option>
                  ))}
                </select>

                {billingPeriods.length === 0 && (
                  <p className="mt-1 text-xs text-red-500">
                    No open billing periods found.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Current Reading
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={currentReading}
                  onChange={(event) => setCurrentReading(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Enter current meter reading"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Anomaly Note
                </label>
                <textarea
                  value={anomalyNote}
                  onChange={(event) => setAnomalyNote(event.target.value)}
                  className="min-h-24 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Optional note if reading looks unusual"
                />
              </div>

              <button
                type="submit"
                disabled={
                  isSubmitting ||
                  assignments.length === 0 ||
                  billingPeriods.length === 0
                }
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Submitting..." : "Submit Reading"}
              </button>
            </form>
          </div>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}
