"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import type { UserRole } from "@/types/auth";

interface DashboardShellProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

function getDashboardPath(role?: UserRole) {
  if (role === "ADMIN") return "/dashboard/admin";
  if (role === "LANDLORD") return "/dashboard/landlord";
  if (role === "TENANT") return "/dashboard/tenant";
  if (role === "METER_READER") return "/dashboard/meter-reader";

  return "/login";
}

function getRoleLabel(role?: UserRole) {
  if (role === "ADMIN") return "Administrator";
  if (role === "LANDLORD") return "Landlord";
  if (role === "TENANT") return "Tenant";
  if (role === "METER_READER") return "Meter Reader";

  return "User";
}

export function DashboardShell({
  title,
  subtitle,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  function handleLogout() {
    logout();
    router.push("/login");
  }

  const dashboardPath = getDashboardPath(user?.role);

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-64 border-r border-slate-200 bg-white md:block">
          <div className="flex h-full flex-col">
            <div className="border-b border-slate-200 p-6">
              <h1 className="text-xl font-bold text-blue-700">
                Smart Water
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Billing Management
              </p>
            </div>

            <nav className="flex-1 space-y-1 p-4">
              <Link
                href={dashboardPath}
                className="block rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700"
              >
                Dashboard
              </Link>

              <div className="block rounded-lg px-4 py-2 text-sm text-slate-400">
                Users
              </div>

              <div className="block rounded-lg px-4 py-2 text-sm text-slate-400">
                Properties
              </div>

              <div className="block rounded-lg px-4 py-2 text-sm text-slate-400">
                Meters
              </div>

              <div className="block rounded-lg px-4 py-2 text-sm text-slate-400">
                Bills
              </div>

              <div className="block rounded-lg px-4 py-2 text-sm text-slate-400">
                Payments
              </div>
            </nav>

            <div className="border-t border-slate-200 p-4">
              <button
                onClick={handleLogout}
                className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
              >
                Logout
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <section className="flex flex-1 flex-col">
          {/* Topbar */}
          <header className="border-b border-slate-200 bg-white px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">{title}</h2>

                {subtitle && (
                  <p className="text-sm text-slate-500">{subtitle}</p>
                )}
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-medium text-slate-900">
                    {user?.full_name || user?.username}
                  </p>
                  <p className="text-xs text-slate-500">
                    {getRoleLabel(user?.role)}
                  </p>
                </div>

                <button
                  onClick={handleLogout}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 md:hidden"
                >
                  Logout
                </button>
              </div>
            </div>
          </header>

          <div className="flex-1 p-6">{children}</div>
        </section>
      </div>
    </main>
  );
}