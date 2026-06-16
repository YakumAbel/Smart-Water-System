"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatCard } from "@/components/dashboard/StatCard";
import { getLandlordDashboard } from "@/lib/dashboard";
import type { LandlordDashboardResponse } from "@/types/dashboard";

export default function LandlordDashboardPage() {
  const [dashboard, setDashboard] =
    useState<LandlordDashboardResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await getLandlordDashboard();
        setDashboard(data);
      } catch {
        setError("Failed to load landlord dashboard.");
      }
    }

    loadDashboard();
  }, []);

  return (
    <ProtectedRoute allowedRoles={["LANDLORD"]}>
      <DashboardShell
        title="Landlord Dashboard"
        subtitle={
          dashboard
            ? `Overview for ${dashboard.landlord_name}`
            : "Manage your properties, tenants, meters, and billing"
        }
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Properties"
            value={dashboard?.total_properties ?? "..."}
            description="Properties under your account"
          />

          <StatCard
            title="Buildings"
            value={dashboard?.total_buildings ?? "..."}
            description="Buildings across properties"
          />

          <StatCard
            title="Units"
            value={dashboard?.total_units ?? "..."}
            description="Rental or service units"
          />

          <StatCard
            title="Tenants"
            value={dashboard?.total_tenants ?? "..."}
            description="Registered tenants"
          />
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Meters"
            value={dashboard?.total_meters ?? "..."}
            description="Meters under your account"
          />

          <StatCard
            title="Meter Readers"
            value={dashboard?.total_meter_readers ?? "..."}
            description="Assigned field officers"
          />

          <StatCard
            title="Total Billed"
            value={dashboard ? `XAF ${dashboard.money.total_billed}` : "..."}
            description="Bills generated"
          />

          <StatCard
            title="Outstanding"
            value={
              dashboard ? `XAF ${dashboard.money.outstanding_balance}` : "..."
            }
            description="Unpaid tenant balances"
          />
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Paid"
            value={dashboard ? `XAF ${dashboard.money.total_paid}` : "..."}
            description="Bill payments received"
          />

          <StatCard
            title="Revenue Collected"
            value={
              dashboard ? `XAF ${dashboard.money.total_revenue_collected}` : "..."
            }
            description="Total collections"
          />

          <StatCard
            title="Overdue Bills"
            value={dashboard?.bills.overdue_bills ?? "..."}
            description="Bills past due date"
          />

          <StatCard
            title="Consumption"
            value={
              dashboard
                ? `${dashboard.consumption.total_consumption} m³`
                : "..."
            }
            description="Total recorded usage"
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
                    <th className="py-2">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {dashboard?.recent_bills.length ? (
                    dashboard.recent_bills.map((bill) => (
                      <tr key={bill.id} className="border-b last:border-0">
                        <td className="py-2">{bill.tenant_name}</td>
                        <td className="py-2">{bill.billing_period}</td>
                        <td className="py-2">XAF {bill.total_amount}</td>
                        <td className="py-2">{bill.status}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="py-4 text-slate-500" colSpan={4}>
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
