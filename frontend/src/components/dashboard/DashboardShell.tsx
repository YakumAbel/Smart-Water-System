"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import type { UserRole } from "@/types/auth";
import {
  LayoutDashboard,
  Building2,
  Home,
  Users,
  Gauge,
  UserCog,
  Receipt,
  Wallet,
  FileText,
  Bell,
  Shield,
  AlertTriangle,
  Landmark,
  CreditCard,
  BarChart3,
  House,
  Scale,
} from "lucide-react";

interface DashboardShellProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

interface NavItem {
  label: string;
  href: string;
  icon: any;
  roles: UserRole[];
  disabled?: boolean;
}

const navItems: NavItem[] = [
  // Admin
  {
    label: "Dashboard",
    href: "/dashboard/admin",
    icon: LayoutDashboard,
    roles: ["ADMIN"],
  },
  {
    label: "Landlords",
    href: "/dashboard/admin/landlords",
    icon: Building2,
    roles: ["ADMIN"],
  },
  {
    label: "Properties",
    href: "/dashboard/admin/properties",
    icon: Home,
    roles: ["ADMIN"],
  },
  {
    label: "Tenants",
    href: "/dashboard/admin/tenants",
    icon: Users,
    roles: ["ADMIN"],
  },
  {
    label: "Meters",
    href: "/dashboard/admin/meters",
    icon: Gauge,
    roles: ["ADMIN"],
  },
  {
    label: "Meter Readers",
    href: "/dashboard/admin/meter-readers",
    icon: UserCog,
    roles: ["ADMIN"],
  },
  {
    label: "Billing Categories",
    href: "/dashboard/admin/billing-categories",
     icon: Receipt,
    roles: ["ADMIN"],
  },
  {
    label: "Billing Periods",
    href: "/dashboard/admin/billing-periods",
    icon: BarChart3,
    roles: ["ADMIN"],
    disabled: true,
  },
  {
    label: "Bills",
    href: "/dashboard/admin/bills",
    icon: FileText,
    roles: ["ADMIN"],
    disabled: true,
  },
  {
    label: "Payments",
    href: "/dashboard/admin/payments",
    icon: CreditCard,
    roles: ["ADMIN"],
    disabled: true,
  },
  {
    label: "Invoices",
    href: "/dashboard/admin/invoices",
    icon: FileText,
    roles: ["ADMIN"],
    disabled: true,
  },
  {
    label: "Receipts",
    href: "/dashboard/admin/receipts",
    icon: FileText,
    roles: ["ADMIN"],
    disabled: true,
  },
  {
    label: "Notifications",
    href: "/dashboard/admin/notifications",
    icon: FileText,
    roles: ["ADMIN"],
    disabled: true,
  },
  {
    label: "Audit Logs",
    href: "/dashboard/admin/audit-logs",
    icon: FileText,
    roles: ["ADMIN"],
    disabled: true,
  },
  {
  label: "Penalty Rules",
  href: "/dashboard/admin/penalty-rules",
  icon: FileText,
  roles: ["ADMIN"],
  disabled: true,
},
{
  label: "Penalties",
  href: "/dashboard/admin/penalties",
  icon: FileText,
  roles: ["ADMIN"],
  disabled: true,
},

  // Landlord
  {
    label: "Dashboard",
    href: "/dashboard/landlord",
    icon: LayoutDashboard,
    roles: ["LANDLORD"],
  },
  {
    label: "Properties",
    href: "/dashboard/landlord/properties",
    icon: Home,
    roles: ["LANDLORD"],
  },
  {
    label: "Buildings",
    href: "/dashboard/landlord/buildings",
    icon: House,
    roles: ["LANDLORD"],
  },

    {
    label: "Units",
    href: "/dashboard/landlord/units",
    icon: House,
    roles: ["LANDLORD"],
  },
  {
    label: "Tenants",
    href: "/dashboard/landlord/tenants",
    icon: Users,
    roles: ["LANDLORD"],
  },
  {
    label: "Meters",
    href: "/dashboard/landlord/meters",
    icon: Gauge,
    roles: ["LANDLORD"],
  },
  {
    label: "Meter Readers",
    href: "/dashboard/landlord/meter-readers",
    icon: UserCog,
    roles: ["LANDLORD"],
  },
  {
    label: "Billing Periods",
    href: "/dashboard/landlord/billing-periods",
    icon: FileText,
    roles: ["LANDLORD"],
  },
{
  label: "Bills",
  href: "/dashboard/landlord/bills",
  icon: FileText,
  roles: ["LANDLORD"],
},
{
  label: "Penalty Rules",
  href: "/dashboard/landlord/penalty-rules",
  icon: FileText,
  roles: ["LANDLORD"],
},
{
  label: "Penalties",
  href: "/dashboard/landlord/penalties",
  icon: Scale,
  roles: ["LANDLORD"],
},
{
  label: "Payments",
  href: "/dashboard/landlord/payments",
  icon: CreditCard,
  roles: ["LANDLORD"],
},
  {
    label: "Invoices",
    href: "/dashboard/landlord/invoices",
    icon: FileText,
    roles: ["LANDLORD"],
    disabled: true,
  },
  {
    label: "Receipts",
    href: "/dashboard/landlord/receipts",
    icon: FileText,
    roles: ["LANDLORD"],
    disabled: true,
  },
  {
    label: "Notifications",
    href: "/dashboard/landlord/notifications",
    icon: Bell,
    roles: ["LANDLORD"],
    disabled: true,
  },

  // Tenant
  {
    label: "Dashboard",
    href: "/dashboard/tenant",
    icon: LayoutDashboard,
    roles: ["TENANT"],
  },
  {
    label: "My Bills",
    href: "/dashboard/tenant/bills",
    icon: FileText,
    roles: ["TENANT"],
  },
  {
    label: "My Wallet",
    href: "/dashboard/tenant/wallet",
    icon: FileText,
    roles: ["TENANT"],
  },
  {
    label: "Payments",
    href: "/dashboard/tenant/payments",
    icon: FileText,
    roles: ["TENANT"],
  },
  {
    label: "Invoices",
    href: "/dashboard/tenant/invoices",
    icon: FileText,
    roles: ["TENANT"],
  },
  {
    label: "Receipts",
    href: "/dashboard/tenant/receipts",
    icon: FileText,
    roles: ["TENANT"],
  },
  {
    label: "Meter Readings",
    href: "/dashboard/tenant/meter-readings",
    icon: FileText,
    roles: ["TENANT"],
  },
  {
    label: "Notifications",
    href: "/dashboard/tenant/notifications",
    icon: FileText,
    roles: ["TENANT"],
  },

  // Meter Reader
  {
    label: "Dashboard",
    href: "/dashboard/meter-reader",
    icon: LayoutDashboard,
    roles: ["METER_READER"],
  },
  {
    label: "Assigned Meters",
    href: "/dashboard/meter-reader/assigned-meters",
    icon: FileText,
    roles: ["METER_READER"],
  },
  {
    label: "Submit Reading",
    href: "/dashboard/meter-reader/submit-reading",
    icon: FileText,
    roles: ["METER_READER"],
  },
  {
    label: "Reading History",
    href: "/dashboard/meter-reader/readings",
    icon: FileText,
    roles: ["METER_READER"],
  },
];

function getRoleLabel(role?: UserRole) {
  if (role === "ADMIN") return "Administrator";
  if (role === "LANDLORD") return "Landlord";
  if (role === "TENANT") return "Tenant";
  if (role === "METER_READER") return "Meter Reader";

  return "User";
}

function getVisibleNavItems(role?: UserRole) {
  if (!role) return [];

  return navItems.filter((item) => item.roles.includes(role));
}

export function DashboardShell({
  title,
  subtitle,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();

  const { user, logout } = useAuthStore();

  const visibleNavItems = getVisibleNavItems(user?.role);

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 bg-slate-900 text-white md:block">
          <div className="flex h-full flex-col">
            <div className="border-b border-slate-800 p-6">
              <h1 className="text-2xl font-bold text-cyan-400">Smart Water</h1>
              <p className="mt-1 text-xs text-slate-500">
                Water Billing Management
              </p>
            </div>

<nav className="flex-1 space-y-1 overflow-y-auto p-4">
  {visibleNavItems.map((item, index) => {
    const isActive = pathname === item.href;
    const itemKey = `${item.href}-${index}`;

    const Icon = item.icon;

    if (item.disabled) {
      return (
        <div
          key={itemKey}
          className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-slate-500"
        >
          <div className="flex items-center gap-3">
            {Icon && <Icon size={18} />}
            <span>{item.label}</span>
          </div>

          <span className="rounded-full bg-slate-700 px-2 py-0.5 text-xs text-slate-300">
            Soon
          </span>
        </div>
      );
    }

    return (
      <Link
        key={itemKey}
        href={item.href}
        className={
          isActive
            ? "flex items-center gap-3 rounded-xl bg-cyan-600 px-4 py-3 text-sm font-semibold text-white shadow-md"
            : "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
        }
      >
        {Icon && <Icon size={18} />}
        <span>{item.label}</span>
      </Link>
    );
  })}
</nav>

            <div className="border-b border-slate-800 p-6">
              <button
                onClick={handleLogout}
                className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
              >
                Logout
              </button>
            </div>
          </div>
        </aside>

        <section className="flex flex-1 flex-col">
          <header className="border-b border-slate-200 bg-white/80 backdrop-blur px-6 py-4">
            <div className="flex items-center justify-between gap-4">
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