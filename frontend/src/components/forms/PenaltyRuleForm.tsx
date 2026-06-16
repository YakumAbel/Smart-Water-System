"use client";

import { FormEvent, useEffect, useState } from "react";
import type { PenaltyRule } from "@/types/resources";
import type { PenaltyRulePayload } from "@/lib/resources";

interface PenaltyRuleFormProps {
  initialData?: PenaltyRule | null;
  isSubmitting: boolean;
  submitLabel: string;
  onSubmit: (data: PenaltyRulePayload) => Promise<void>;
}

export function PenaltyRuleForm({
  initialData,
  isSubmitting,
  submitLabel,
  onSubmit,
}: PenaltyRuleFormProps) {
  const [name, setName] = useState("");
  const [penaltyType, setPenaltyType] = useState<"FIXED" | "PERCENTAGE">(
    "FIXED"
  );
  const [fixedAmount, setFixedAmount] = useState("0.00");
  const [percentage, setPercentage] = useState("0.00");
  const [graceDays, setGraceDays] = useState(0);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceDays, setRecurrenceDays] = useState(0);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!initialData) return;

    setName(initialData.name);
    setPenaltyType(initialData.penalty_type);
    setFixedAmount(initialData.fixed_amount);
    setPercentage(initialData.percentage);
    setGraceDays(initialData.grace_days);
    setIsRecurring(initialData.is_recurring);
    setRecurrenceDays(initialData.recurrence_days);
    setIsActive(initialData.is_active);
  }, [initialData]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    await onSubmit({
      name,
      penalty_type: penaltyType,
      fixed_amount: penaltyType === "FIXED" ? fixedAmount : "0.00",
      percentage: penaltyType === "PERCENTAGE" ? percentage : "0.00",
      grace_days: Number(graceDays),
      is_recurring: isRecurring,
      recurrence_days: isRecurring ? Number(recurrenceDays) : 0,
      is_active: isActive,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Rule Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          placeholder="Example: 10% Late Payment Penalty"
          required
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Penalty Type
        </label>
        <select
          value={penaltyType}
          onChange={(event) =>
            setPenaltyType(event.target.value as "FIXED" | "PERCENTAGE")
          }
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="FIXED">Fixed Amount</option>
          <option value="PERCENTAGE">Percentage</option>
        </select>
      </div>

      {penaltyType === "FIXED" && (
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Fixed Amount
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={fixedAmount}
            onChange={(event) => setFixedAmount(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            required
          />
        </div>
      )}

      {penaltyType === "PERCENTAGE" && (
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Percentage
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            max="100"
            value={percentage}
            onChange={(event) => setPercentage(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            required
          />
        </div>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Grace Days
        </label>
        <input
          type="number"
          min="0"
          value={graceDays}
          onChange={(event) => setGraceDays(Number(event.target.value))}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          required
        />
        <p className="mt-1 text-xs text-slate-500">
          Number of days after bill due date before penalty applies.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <input
          id="is_recurring"
          type="checkbox"
          checked={isRecurring}
          onChange={(event) => setIsRecurring(event.target.checked)}
          className="h-4 w-4 rounded border-slate-300"
        />
        <label htmlFor="is_recurring" className="text-sm text-slate-700">
          Recurring penalty
        </label>
      </div>

      {isRecurring && (
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Recurrence Days
          </label>
          <input
            type="number"
            min="1"
            value={recurrenceDays}
            onChange={(event) => setRecurrenceDays(Number(event.target.value))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            required={isRecurring}
          />
          <p className="mt-1 text-xs text-slate-500">
            Number of days between repeated penalties.
          </p>
        </div>
      )}

      <div className="flex items-center gap-2">
        <input
          id="is_active"
          type="checkbox"
          checked={isActive}
          onChange={(event) => setIsActive(event.target.checked)}
          className="h-4 w-4 rounded border-slate-300"
        />
        <label htmlFor="is_active" className="text-sm text-slate-700">
          Active
        </label>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}