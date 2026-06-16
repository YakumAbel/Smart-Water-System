"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import {
  getCurrentTenant,
  getWallets,
  getWalletTransactions,
} from "@/lib/resources";
import type {
  Tenant,
  TenantWallet,
  WalletTransaction,
} from "@/types/resources";

const PAGE_SIZE = 10;

const transactionTypeOptions = [
  { label: "Credit", value: "CREDIT" },
  { label: "Debit", value: "DEBIT" },
  { label: "Refund", value: "REFUND" },
  { label: "Bill Deduction", value: "BILL_DEDUCTION" },
];

export default function TenantWalletPage() {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [wallet, setWallet] = useState<TenantWallet | null>(null);

  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [transactionCount, setTransactionCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [transactionType, setTransactionType] = useState("");

  const [isLoadingWallet, setIsLoadingWallet] = useState(true);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(true);
  const [error, setError] = useState("");

  async function loadWalletAndTransactions() {
    try {
      setError("");

      let currentTenant = tenant;

      if (!currentTenant) {
        setIsLoadingWallet(true);
        currentTenant = await getCurrentTenant();
        setTenant(currentTenant);

        const walletData = await getWallets({
          tenant: currentTenant.id,
          page_size: 1,
        });

        const currentWallet = walletData.results[0] || null;
        setWallet(currentWallet);
        setIsLoadingWallet(false);

        if (!currentWallet) {
          setTransactions([]);
          setTransactionCount(0);
          setIsLoadingTransactions(false);
          return;
        }

        setIsLoadingTransactions(true);

        const transactionData = await getWalletTransactions({
          wallet: currentWallet.id,
          page,
          page_size: PAGE_SIZE,
          search: search || undefined,
          transaction_type: transactionType || undefined,
        });

        setTransactions(transactionData.results);
        setTransactionCount(transactionData.count);
        return;
      }

      let currentWallet = wallet;

      if (!currentWallet) {
        setIsLoadingWallet(true);

        const walletData = await getWallets({
          tenant: currentTenant.id,
          page_size: 1,
        });

        currentWallet = walletData.results[0] || null;
        setWallet(currentWallet);
        setIsLoadingWallet(false);
      }

      if (!currentWallet) {
        setTransactions([]);
        setTransactionCount(0);
        setIsLoadingTransactions(false);
        return;
      }

      setIsLoadingTransactions(true);

      const transactionData = await getWalletTransactions({
        wallet: currentWallet.id,
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        transaction_type: transactionType || undefined,
      });

      setTransactions(transactionData.results);
      setTransactionCount(transactionData.count);
    } catch {
      setError("Failed to load wallet information.");
    } finally {
      setIsLoadingWallet(false);
      setIsLoadingTransactions(false);
    }
  }

  useEffect(() => {
    loadWalletAndTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, transactionType]);

  function handleSearchChange(value: string) {
    setPage(1);
    setSearch(value);
  }

  function handleTransactionTypeChange(value: string) {
    setPage(1);
    setTransactionType(value);
  }

  return (
    <ProtectedRoute allowedRoles={["TENANT"]}>
      <DashboardShell
        title="My Wallet"
        subtitle={tenant ? `Wallet for ${tenant.full_name}` : "Wallet balance"}
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {isLoadingWallet ? (
          <p className="text-sm text-slate-500">Loading wallet...</p>
        ) : !wallet ? (
          <EmptyState
            title="No wallet found"
            description="Your wallet will appear here after it is created."
          />
        ) : (
          <>
            <div className="mb-6 grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Current Wallet Balance
                </p>
                <p className="mt-2 text-4xl font-bold text-slate-900">
                  K{wallet.balance}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Tenant: {wallet.tenant_name}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-900">
                  Wallet Details
                </h3>

                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Phone</span>
                    <span className="font-medium text-slate-900">
                      {wallet.tenant_phone}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500">Created</span>
                    <span className="font-medium text-slate-900">
                      {new Date(wallet.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500">Updated</span>
                    <span className="font-medium text-slate-900">
                      {new Date(wallet.updated_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <button
                  disabled
                  className="mt-6 rounded-lg bg-slate-300 px-4 py-2 text-sm font-medium text-white"
                >
                  Top Up Soon
                </button>
              </div>
            </div>

            <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900">
                Wallet Transactions
              </h3>
              <p className="text-sm text-slate-500">
                Total transactions: {transactionCount}
              </p>
            </div>

            <ResourceToolbar
              searchValue={search}
              statusValue={transactionType}
              statusOptions={transactionTypeOptions}
              searchPlaceholder="Search wallet transactions..."
              onSearchChange={handleSearchChange}
              onStatusChange={handleTransactionTypeChange}
              onRefresh={loadWalletAndTransactions}
            />

            {isLoadingTransactions ? (
              <p className="text-sm text-slate-500">
                Loading wallet transactions...
              </p>
            ) : transactions.length === 0 ? (
              <EmptyState
                title="No wallet transactions found"
                description="Try changing your search or transaction type filter."
              />
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Reference</th>
                        <th className="px-4 py-3">Description</th>
                        <th className="px-4 py-3">Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {transactions.map((transaction) => (
                        <tr
                          key={transaction.id}
                          className="border-t border-slate-200"
                        >
                          <td className="px-4 py-3">
                            {transaction.transaction_type}
                          </td>
                          <td className="px-4 py-3">K{transaction.amount}</td>
                          <td className="px-4 py-3">
                            {transaction.reference || "-"}
                          </td>
                          <td className="px-4 py-3">
                            {transaction.description || "-"}
                          </td>
                          <td className="px-4 py-3">
                            {new Date(
                              transaction.created_at
                            ).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <Pagination
                  count={transactionCount}
                  page={page}
                  pageSize={PAGE_SIZE}
                  onPageChange={setPage}
                />
              </div>
            )}
          </>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}