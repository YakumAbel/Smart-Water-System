"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DetailCard, DetailRow } from "@/components/dashboard/DetailCard";
import { getBill } from "@/lib/resources";
import type { Bill } from "@/types/resources";

export default function TenantBillDetailPage() {
  const params = useParams();
  const billId = Number(params.id);

  const [bill, setBill] = useState<Bill | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBill() {
      try {
        setIsLoading(true);
        setError("");

        const data = await getBill(billId);
        setBill(data);
      } catch {
        setError("Failed to load bill details.");
      } finally {
        setIsLoading(false);
      }
    }

    if (billId) {
      loadBill();
    }
  }, [billId]);

  return (
    <ProtectedRoute allowedRoles={["TENANT"]}>
      <DashboardShell
        title="Bill Details"
        subtitle={bill ? `${bill.billing_period_name} — ${bill.meter_number}` : "View bill details"}
      >
        <div className="mb-6">
          <Link
            href="/dashboard/tenant/bills"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            ← Back to Bills
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading bill details...</p>
        ) : !bill ? (
          <p className="text-sm text-slate-500">Bill not found.</p>
        ) : (
          <div className="grid gap-6 xl:grid-cols-2">
            <DetailCard title="Bill Information">
              <DetailRow label="Bill ID" value={bill.id} />
              <DetailRow label="Billing Period" value={bill.billing_period_name} />
              <DetailRow label="Tenant" value={bill.tenant_name} />
              <DetailRow label="Phone" value={bill.tenant_phone} />
              <DetailRow label="Meter Number" value={bill.meter_number} />
              <DetailRow label="Due Date" value={bill.due_date} />
              <DetailRow label="Status" value={bill.status} />
            </DetailCard>

            <DetailCard title="Charges">
              <DetailRow label="Consumption" value={`${bill.consumption} m³`} />
              <DetailRow label="Water Charge" value={`K${bill.water_charge}`} />
              <DetailRow label="Fixed Charge" value={`K${bill.fixed_charge}`} />
              <DetailRow label="Service Fee" value={`K${bill.service_fee}`} />
              <DetailRow label="VAT" value={`K${bill.vat_amount}`} />
              <DetailRow label="Penalty" value={`K${bill.penalty_amount}`} />
              <DetailRow label="Total Amount" value={`K${bill.total_amount}`} />
              <DetailRow label="Amount Paid" value={`K${bill.amount_paid}`} />
              <DetailRow label="Balance" value={`K${bill.balance}`} />
            </DetailCard>
          </div>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}