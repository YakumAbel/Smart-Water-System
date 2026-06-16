"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DetailCard, DetailRow } from "@/components/dashboard/DetailCard";
import { getReceipt } from "@/lib/resources";
import type { Receipt } from "@/types/resources";

export default function TenantReceiptDetailPage() {
  const params = useParams();
  const receiptId = Number(params.id);

  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadReceipt() {
      try {
        setIsLoading(true);
        setError("");

        const data = await getReceipt(receiptId);
        setReceipt(data);
      } catch {
        setError("Failed to load receipt details.");
      } finally {
        setIsLoading(false);
      }
    }

    if (receiptId) {
      loadReceipt();
    }
  }, [receiptId]);

  return (
    <ProtectedRoute allowedRoles={["TENANT"]}>
      <DashboardShell
        title="Receipt Details"
        subtitle={receipt ? receipt.receipt_number || `Receipt ${receipt.id}` : "View receipt details"}
      >
        <div className="mb-6">
          <Link
            href="/dashboard/tenant/receipts"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            ← Back to Receipts
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading receipt details...</p>
        ) : !receipt ? (
          <p className="text-sm text-slate-500">Receipt not found.</p>
        ) : (
          <div className="grid gap-6 xl:grid-cols-2">
            <DetailCard title="Receipt Information">
              <DetailRow label="Receipt Number" value={receipt.receipt_number || `RCT-${receipt.id}`} />
              <DetailRow label="Tenant" value={receipt.tenant_name} />
              <DetailRow label="Phone" value={receipt.tenant_phone} />
              <DetailRow label="Payment Reference" value={receipt.payment_reference || "-"} />
              <DetailRow label="Payment Type" value={receipt.payment_type} />
              <DetailRow label="Payment Method" value={receipt.payment_method} />
              <DetailRow label="Status" value={receipt.status} />
              <DetailRow label="Issued At" value={new Date(receipt.issued_at).toLocaleString()} />
            </DetailCard>

            <DetailCard title="Payment Details">
              <DetailRow label="Amount" value={`K${receipt.amount}`} />
              <DetailRow label="Bill ID" value={receipt.bill || "-"} />
              <DetailRow label="Bill Reference" value={receipt.bill_reference || "-"} />
              <DetailRow label="Notes" value={receipt.notes || "-"} />
            </DetailCard>
          </div>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}