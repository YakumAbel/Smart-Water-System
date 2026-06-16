"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DetailCard, DetailRow } from "@/components/dashboard/DetailCard";
import { getInvoice } from "@/lib/resources";
import type { Invoice } from "@/types/resources";

export default function TenantInvoiceDetailPage() {
  const params = useParams();
  const invoiceId = Number(params.id);

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadInvoice() {
      try {
        setIsLoading(true);
        setError("");

        const data = await getInvoice(invoiceId);
        setInvoice(data);
      } catch {
        setError("Failed to load invoice details.");
      } finally {
        setIsLoading(false);
      }
    }

    if (invoiceId) {
      loadInvoice();
    }
  }, [invoiceId]);

  return (
    <ProtectedRoute allowedRoles={["TENANT"]}>
      <DashboardShell
        title="Invoice Details"
        subtitle={invoice ? invoice.invoice_number || `Invoice ${invoice.id}` : "View invoice details"}
      >
        <div className="mb-6">
          <Link
            href="/dashboard/tenant/invoices"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            ← Back to Invoices
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading invoice details...</p>
        ) : !invoice ? (
          <p className="text-sm text-slate-500">Invoice not found.</p>
        ) : (
          <div className="grid gap-6 xl:grid-cols-2">
            <DetailCard title="Invoice Information">
              <DetailRow label="Invoice Number" value={invoice.invoice_number || `INV-${invoice.id}`} />
              <DetailRow label="Billing Period" value={invoice.billing_period_name} />
              <DetailRow label="Tenant" value={invoice.tenant_name} />
              <DetailRow label="Phone" value={invoice.tenant_phone} />
              <DetailRow label="Meter Number" value={invoice.meter_number} />
              <DetailRow label="Issue Date" value={invoice.issue_date} />
              <DetailRow label="Due Date" value={invoice.due_date} />
              <DetailRow label="Invoice Status" value={invoice.status} />
              <DetailRow label="Bill Status" value={invoice.bill_status} />
            </DetailCard>

            <DetailCard title="Invoice Amounts">
              <DetailRow label="Consumption" value={`${invoice.consumption} m³`} />
              <DetailRow label="Water Charge" value={`K${invoice.water_charge}`} />
              <DetailRow label="Fixed Charge" value={`K${invoice.fixed_charge}`} />
              <DetailRow label="Service Fee" value={`K${invoice.service_fee}`} />
              <DetailRow label="VAT" value={`K${invoice.vat_amount}`} />
              <DetailRow label="Penalty" value={`K${invoice.penalty_amount}`} />
              <DetailRow label="Total Amount" value={`K${invoice.total_amount}`} />
              <DetailRow label="Amount Paid" value={`K${invoice.amount_paid}`} />
              <DetailRow label="Balance" value={`K${invoice.balance}`} />
            </DetailCard>
          </div>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}