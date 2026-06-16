"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { PenaltyRuleForm } from "@/components/forms/PenaltyRuleForm";
import { createPenaltyRule } from "@/lib/resources";
import type { PenaltyRulePayload } from "@/lib/resources";

export default function NewPenaltyRulePage() {
  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(data: PenaltyRulePayload) {
    try {
      setIsSubmitting(true);
      setError("");

      await createPenaltyRule(data);

      router.push("/dashboard/landlord/penalty-rules");
    } catch (error: any) {
      const message =
        error?.response?.data?.detail ||
        error?.response?.data?.name?.[0] ||
        error?.response?.data?.penalty_type?.[0] ||
        "Failed to create penalty rule.";

      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <ProtectedRoute allowedRoles={["LANDLORD"]}>
      <DashboardShell
        title="Add Penalty Rule"
        subtitle="Create a new overdue bill penalty configuration"
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <PenaltyRuleForm
          isSubmitting={isSubmitting}
          submitLabel="Create Rule"
          onSubmit={handleSubmit}
        />
      </DashboardShell>
    </ProtectedRoute>
  );
}