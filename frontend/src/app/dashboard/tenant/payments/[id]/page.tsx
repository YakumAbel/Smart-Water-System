"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DetailCard, DetailRow } from "@/components/dashboard/DetailCard";
import { getPayment } from "@/lib/resources";
import type { Payment } from "@/types/resources";

export default function TenantPaymentDetailPage() {
  const params = useParams();
  const paymentId = Number(params.id);

  const [payment, setPayment] = useState<Payment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPayment() {
      try {
        setIsLoading(true);
        setError("");

        const data = await getPayment(paymentId);
        setPayment(data);
      } catch {
        setError("Failed to load payment details.");
      } finally {
        setIsLoading(false);
      }
    }

    if (paymentId) {
      loadPayment();
    }
  }, [paymentId]);

  return (
    <ProtectedRoute allowedRoles={["TENANT"]}>
      <DashboardShell
        title="Payment Details"
        subtitle={payment ? payment.reference || `Payment ${payment.id}` : "View payment details"}
      >
        <div className="mb-6">
          <Link
            href="/dashboard/tenant/payments"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            ← Back to Payments
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading payment details...</p>
        ) : !payment ? (
          <p className="text-sm text-slate-500">Payment not found.</p>
        ) : (
          <div className="grid gap-6 xl:grid-cols-2">
            <DetailCard title="Payment Information">
              <DetailRow label="Payment ID" value={payment.id} />
              <DetailRow label="Tenant" value={payment.tenant_name} />
              <DetailRow label="Phone" value={payment.tenant_phone} />
              <DetailRow label="Type" value={payment.payment_type} />
              <DetailRow label="Method" value={payment.payment_method} />
              <DetailRow label="Status" value={payment.status} />
              <DetailRow label="Reference" value={payment.reference || "-"} />
              <DetailRow label="Created At" value={new Date(payment.created_at).toLocaleString()} />
            </DetailCard>

            <DetailCard title="Amount and Related Records">
              <DetailRow label="Amount" value={`K${payment.amount}`} />
              <DetailRow label="Bill ID" value={payment.bill || "-"} />
              <DetailRow label="Bill Reference" value={payment.bill_reference || "-"} />
              <DetailRow label="Wallet Transaction ID" value={payment.wallet_transaction || "-"} />
              <DetailRow label="Recorded By" value={payment.recorded_by_username || "-"} />
              <DetailRow label="Notes" value={payment.notes || "-"} />
            </DetailCard>
          </div>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}