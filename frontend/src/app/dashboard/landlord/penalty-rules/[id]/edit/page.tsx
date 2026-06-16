"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { PenaltyRuleForm } from "@/components/forms/PenaltyRuleForm";
import {
  getPenaltyRule,
  updatePenaltyRule,
} from "@/lib/resources";
import type { PenaltyRulePayload } from "@/lib/resources";
import type { PenaltyRule } from "@/types/resources";

export default function EditPenaltyRulePage() {
  const params = useParams();
  const router = useRouter();

  const ruleId = Number(params.id);

  const [rule, setRule] = useState<PenaltyRule | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function loadRule() {
    try {
      setIsLoading(true);
      setError("");

      const data = await getPenaltyRule(ruleId);
      setRule(data);
    } catch {
      setError("Failed to load penalty rule.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (ruleId) {
      loadRule();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ruleId]);

  async function handleSubmit(data: PenaltyRulePayload) {
    try {
      setIsSubmitting(true);
      setError("");

      await updatePenaltyRule(ruleId, data);

      router.push("/dashboard/landlord/penalty-rules");
    } catch (error: any) {
      const message =
        error?.response?.data?.detail ||
        error?.response?.data?.name?.[0] ||
        error?.response?.data?.penalty_type?.[0] ||
        "Failed to update penalty rule.";

      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <ProtectedRoute allowedRoles={["LANDLORD"]}>
      <DashboardShell
        title="Edit Penalty Rule"
        subtitle="Update overdue bill penalty configuration"
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading penalty rule...</p>
        ) : !rule ? (
          <p className="text-sm text-slate-500">Penalty rule not found.</p>
        ) : (
          <PenaltyRuleForm
            initialData={rule}
            isSubmitting={isSubmitting}
            submitLabel="Update Rule"
            onSubmit={handleSubmit}
          />
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}