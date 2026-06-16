"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatCard } from "@/components/dashboard/StatCard";
import { getAdminDashboard } from "@/lib/dashboard";
import type { AdminDashboardResponse } from "@/types/dashboard";

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState<AdminDashboardResponse | null>(
    null
  );
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await getAdminDashboard();
        setDashboard(data);
      } catch {
        setError("Failed to load admin dashboard.");
      }
    }

    loadDashboard();
  }, []);

  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <DashboardShell
        title="Admin Dashboard"
        subtitle="System-wide overview and management"
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-5">
          <StatCard
            title="Landlords"
            value={dashboard?.total_landlords ?? "..."}
            description="Registered landlords"
          />

          <StatCard
            title="Tenants"
            value={dashboard?.total_tenants ?? "..."}
            description="Registered tenants"
          />

          <StatCard
            title="Properties"
            value={dashboard?.total_properties ?? "..."}
            description="Registered properties"
          />

          <StatCard
            title="Meters"
            value={dashboard?.total_meters ?? "..."}
            description="Installed meters"
          />

          <StatCard
            title="Meter Readers"
            value={dashboard?.total_meter_readers ?? "..."}
            description="Field officers"
          />
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-5">
          <StatCard
            title="Total Billed"
            value={dashboard ? `K${dashboard.money.total_billed}` : "..."}
            description="All generated bills"
          />

          <StatCard
            title="Total Paid"
            value={dashboard ? `K${dashboard.money.total_paid}` : "..."}
            description="Bill payments received"
          />

          <StatCard
            title="Outstanding"
            value={
              dashboard ? `K${dashboard.money.outstanding_balance}` : "..."
            }
            description="Unpaid balances"
          />

          <StatCard
            title="Wallet Balance"
            value={
              dashboard ? `K${dashboard.money.total_wallet_balance}` : "..."
            }
            description="Tenant wallet balances"
          />

          <StatCard
            title="Revenue Collected"
            value={
              dashboard ? `K${dashboard.money.total_revenue_collected}` : "..."
            }
            description="All completed collections"
          />
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Bills"
            value={dashboard?.bills.total_bills ?? "..."}
            description="Generated bills"
          />

          <StatCard
            title="Overdue Bills"
            value={dashboard?.bills.overdue_bills ?? "..."}
            description="Bills past due date"
          />

          <StatCard
            title="Total Consumption"
            value={
              dashboard
                ? `${dashboard.consumption.total_consumption} m³`
                : "..."
            }
            description="Recorded usage"
          />

          <StatCard
            title="Flagged Readings"
            value={dashboard?.consumption.flagged_readings ?? "..."}
            description="Readings needing review"
          />
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              Recent Bills
            </h3>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="py-2">Tenant</th>
                    <th className="py-2">Period</th>
                    <th className="py-2">Amount</th>
                    <th className="py-2">Balance</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {dashboard?.recent_bills.length ? (
                    dashboard.recent_bills.map((bill) => (
                      <tr key={bill.id} className="border-b last:border-0">
                        <td className="py-2">{bill.tenant_name}</td>
                        <td className="py-2">{bill.billing_period}</td>
                        <td className="py-2">K{bill.total_amount}</td>
                        <td className="py-2">K{bill.balance}</td>
                        <td className="py-2">{bill.status}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="py-4 text-slate-500" colSpan={5}>
                        No recent bills found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              Recent Payments
            </h3>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="py-2">Tenant</th>
                    <th className="py-2">Type</th>
                    <th className="py-2">Method</th>
                    <th className="py-2">Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {dashboard?.recent_payments.length ? (
                    dashboard.recent_payments.map((payment) => (
                      <tr key={payment.id} className="border-b last:border-0">
                        <td className="py-2">{payment.tenant_name}</td>
                        <td className="py-2">{payment.payment_type}</td>
                        <td className="py-2">{payment.payment_method}</td>
                        <td className="py-2">K{payment.amount}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="py-4 text-slate-500" colSpan={4}>
                        No recent payments found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </DashboardShell>
    </ProtectedRoute>
  );
}
