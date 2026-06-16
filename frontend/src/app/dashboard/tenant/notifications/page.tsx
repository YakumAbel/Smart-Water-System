"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Pagination } from "@/components/dashboard/Pagination";
import { ResourceToolbar } from "@/components/dashboard/ResourceToolbar";
import { getCurrentTenant, getNotifications } from "@/lib/resources";
import type { Notification, Tenant } from "@/types/resources";

const PAGE_SIZE = 10;

const notificationStatusOptions = [
  { label: "Pending", value: "PENDING" },
  { label: "Sent", value: "SENT" },
  { label: "Failed", value: "FAILED" },
  { label: "Cancelled", value: "CANCELLED" },
];

export default function TenantNotificationsPage() {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [count, setCount] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadNotifications() {
    try {
      setIsLoading(true);
      setError("");

      let currentTenant = tenant;

      if (!currentTenant) {
        currentTenant = await getCurrentTenant();
        setTenant(currentTenant);
      }

      const data = await getNotifications({
        tenant: currentTenant.id,
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        status: status || undefined,
      });

      setNotifications(data.results);
      setCount(data.count);
    } catch {
      setError("Failed to load notifications.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, status]);

  function handleSearchChange(value: string) {
    setPage(1);
    setSearch(value);
  }

  function handleStatusChange(value: string) {
    setPage(1);
    setStatus(value);
  }

  return (
    <ProtectedRoute allowedRoles={["TENANT"]}>
      <DashboardShell
        title="Notifications"
        subtitle={
          tenant ? `Notifications for ${tenant.full_name}` : "View notifications"
        }
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            Notification History
          </h3>
          <p className="text-sm text-slate-500">
            Total notifications: {count}
          </p>
        </div>

        <ResourceToolbar
          searchValue={search}
          statusValue={status}
          statusOptions={notificationStatusOptions}
          searchPlaceholder="Search notifications..."
          onSearchChange={handleSearchChange}
          onStatusChange={handleStatusChange}
          onRefresh={loadNotifications}
        />

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <EmptyState
            title="No notifications found"
            description="Try changing your search or status filter."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Channel</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Read</th>
                    <th className="px-4 py-3">Created</th>
                  </tr>
                </thead>

                <tbody>
                  {notifications.map((notification) => (
                    <tr
                      key={notification.id}
                      className="border-t border-slate-200"
                    >
                      <td className="px-4 py-3">
                        {notification.notification_type}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {notification.subject || "-"}
                      </td>
                      <td className="px-4 py-3">{notification.channel}</td>
                      <td className="px-4 py-3">{notification.status}</td>
                      <td className="px-4 py-3">
                        {notification.is_read ? "Yes" : "No"}
                      </td>
                      <td className="px-4 py-3">
                        {new Date(notification.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              count={count}
              page={page}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </div>
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}
