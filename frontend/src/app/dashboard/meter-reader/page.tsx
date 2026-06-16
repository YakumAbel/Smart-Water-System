"use client";

import { useEffect, useState } from "react";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatCard } from "@/components/dashboard/StatCard";

import { useAuthStore } from "@/store/authStore";

import { getCurrentMeterReaderProfile } from "@/lib/meterReader";
import { getMeterReaderAssignments } from "@/lib/resources";

import type { MeterReaderProfile } from "@/types/resources";

export default function MeterReaderDashboardPage() {
  const { user } = useAuthStore();

  const [profile, setProfile] =
    useState<MeterReaderProfile | null>(null);

  const [assignedMeters, setAssignedMeters] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  async function loadDashboard() {
    try {
      setLoading(true);

      const currentProfile =
        await getCurrentMeterReaderProfile(user);

      if (!currentProfile) {
        setAssignedMeters(0);
        return;
      }

      setProfile(currentProfile);

      const assignmentData =
        await getMeterReaderAssignments({
          meter_reader: currentProfile.id,
          page_size: 1,
        });

      setAssignedMeters(
        assignmentData.count
      );
    } catch (error) {
      console.error(
        "Failed to load dashboard",
        error
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) {
      loadDashboard();
    }
  }, [user]);

  return (
    <ProtectedRoute allowedRoles={["METER_READER"]}>
      <DashboardShell
        title="Meter Reader Dashboard"
        subtitle={
          profile
            ? `Welcome ${profile.full_name}`
            : "Submit and manage assigned meter readings"
        }
      >
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Assigned Meters"
            value={
              loading
                ? "..."
                : String(assignedMeters)
            }
            description="Meters assigned to you"
          />

          <StatCard
            title="Readings Today"
            value="-"
            description="Coming soon"
          />

          <StatCard
            title="Pending Readings"
            value="-"
            description="Coming soon"
          />

          <StatCard
            title="Rejected Readings"
            value="-"
            description="Coming soon"
          />
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            Meter Reading Tasks
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            You currently have{" "}
            <span className="font-semibold">
              {assignedMeters}
            </span>{" "}
            assigned meter
            {assignedMeters === 1
              ? ""
              : "s"}
            .
          </p>
        </div>
      </DashboardShell>
    </ProtectedRoute>
  );
}