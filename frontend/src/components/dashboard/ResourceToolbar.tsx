"use client";

import { FormEvent, useState } from "react";

interface StatusOption {
  label: string;
  value: string;
}

interface ResourceToolbarProps {
  searchValue: string;
  statusValue?: string;
  statusOptions?: StatusOption[];
  searchPlaceholder?: string;
  onSearchChange: (value: string) => void;
  onStatusChange?: (value: string) => void;
  onRefresh?: () => void;
}

export function ResourceToolbar({
  searchValue,
  statusValue,
  statusOptions,
  searchPlaceholder = "Search...",
  onSearchChange,
  onStatusChange,
  onRefresh,
}: ResourceToolbarProps) {
  const [localSearch, setLocalSearch] = useState(searchValue);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearchChange(localSearch.trim());
  }

  function handleClear() {
    setLocalSearch("");
    onSearchChange("");

    if (onStatusChange) {
      onStatusChange("");
    }
  }

  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 md:flex-row md:items-center"
      >
        <input
          type="text"
          value={localSearch}
          onChange={(event) => setLocalSearch(event.target.value)}
          placeholder={searchPlaceholder}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 md:max-w-sm"
        />

        {statusOptions && onStatusChange && (
          <select
            value={statusValue || ""}
            onChange={(event) => onStatusChange(event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All statuses</option>

            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        )}

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Search
        </button>

        <button
          type="button"
          onClick={handleClear}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Clear
        </button>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Refresh
          </button>
        )}
      </form>
    </div>
  );
}