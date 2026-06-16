"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatCard } from "@/components/dashboard/StatCard";
import { getTenantDashboard } from "@/lib/dashboard";
import type { TenantDashboardResponse } from "@/types/dashboard";

export default function TenantDashboardPage() {
  const [dashboard, setDashboard] = useState<TenantDashboardResponse | null>(
    null
  );
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await getTenantDashboard();
        setDashboard(data);
      } catch {
        setError("Failed to load tenant dashboard.");
      }
    }

    loadDashboard();
  }, []);

  return (
    <ProtectedRoute allowedRoles={["TENANT"]}>
      <DashboardShell
        title="Tenant Dashboard"
        subtitle={
          dashboard
            ? `${dashboard.tenant_name} — ${dashboard.landlord_name}`
            : "View your wallet, bills, payments, and usage"
        }
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Wallet Balance"
            value={dashboard ? `K${dashboard.wallet_balance}` : "..."}
            description="Available wallet funds"
          />

          <StatCard
            title="Total Billed"
            value={dashboard ? `K${dashboard.money.total_billed}` : "..."}
            description="Your total billed amount"
          />

          <StatCard
            title="Total Paid"
            value={dashboard ? `K${dashboard.money.total_paid}` : "..."}
            description="Payments made"
          />

          <StatCard
            title="Outstanding"
            value={
              dashboard ? `K${dashboard.money.outstanding_balance}` : "..."
            }
            description="Balance still unpaid"
          />
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Bills"
            value={dashboard?.bills.total_bills ?? "..."}
            description="Bills generated for you"
          />

          <StatCard
            title="Overdue Bills"
            value={dashboard?.bills.overdue_bills ?? "..."}
            description="Bills past due date"
          />

          <StatCard
            title="Water Usage"
            value={
              dashboard
                ? `${dashboard.consumption.total_consumption} m³`
                : "..."
            }
            description="Total recorded consumption"
          />

          <StatCard
            title="Readings"
            value={dashboard?.consumption.total_readings ?? "..."}
            description="Meter readings recorded"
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
                    <th className="py-2">Period</th>
                    <th className="py-2">Meter</th>
                    <th className="py-2">Amount</th>
                    <th className="py-2">Balance</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {dashboard?.recent_bills.length ? (
                    dashboard.recent_bills.map((bill) => (
                      <tr key={bill.id} className="border-b last:border-0">
                        <td className="py-2">{bill.billing_period}</td>
                        <td className="py-2">{bill.meter_number}</td>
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
                    <th className="py-2">Type</th>
                    <th className="py-2">Method</th>
                    <th className="py-2">Amount</th>
                    <th className="py-2">Reference</th>
                  </tr>
                </thead>

                <tbody>
                  {dashboard?.recent_payments.length ? (
                    dashboard.recent_payments.map((payment) => (
                      <tr key={payment.id} className="border-b last:border-0">
                        <td className="py-2">{payment.payment_type}</td>
                        <td className="py-2">{payment.payment_method}</td>
                        <td className="py-2">K{payment.amount}</td>
                        <td className="py-2">{payment.reference || "-"}</td>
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

        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            Recent Notifications
          </h3>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-slate-500">
                  <th className="py-2">Type</th>
                  <th className="py-2">Subject</th>
                  <th className="py-2">Channel</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Read</th>
                </tr>
              </thead>

              <tbody>
                {dashboard?.recent_notifications.length ? (
                  dashboard.recent_notifications.map((notification) => (
                    <tr
                      key={notification.id}
                      className="border-b last:border-0"
                    >
                      <td className="py-2">
                        {notification.notification_type}
                      </td>
                      <td className="py-2">{notification.subject || "-"}</td>
                      <td className="py-2">{notification.channel}</td>
                      <td className="py-2">{notification.status}</td>
                      <td className="py-2">
                        {notification.is_read ? "Yes" : "No"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-4 text-slate-500" colSpan={5}>
                      No recent notifications found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </DashboardShell>
    </ProtectedRoute>
  );
}
