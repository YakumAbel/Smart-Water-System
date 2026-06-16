"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { UserRole } from "@/types/auth";
import { useAuthStore } from "@/store/authStore";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const router = useRouter();

  const { user, isAuthenticated, isLoading, loadUser } = useAuthStore();

  const allowedRolesKey = allowedRoles?.join(",");

  useEffect(() => {
    async function init() {
      const loadedUser = await loadUser();

      if (!loadedUser) {
        router.replace("/login");
        return;
      }

      if (allowedRolesKey) {
        const roleList = allowedRolesKey.split(",") as UserRole[];

        if (!roleList.includes(loadedUser.role)) {
          router.replace("/login");
        }
      }
    }

    init();
  }, [allowedRolesKey, loadUser, router]);

  if (isLoading || !isAuthenticated || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-slate-600">Loading...</p>
      </main>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}