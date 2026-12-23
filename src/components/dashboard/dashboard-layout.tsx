"use client";

import { useCallback, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardTopbar } from "@/components/dashboard/dashboard-topbar";
import { MobileDashboardDrawer } from "@/components/dashboard/mobile-dashboard-drawer";
import type { NavbarUser } from "@/components/layout/profile-menu";
import { authClient } from "@/lib/auth-client";
import type { UserRole } from "@/lib/roles";

export interface DashboardLayoutProps {
  user: NavbarUser;
  role: UserRole;
  children: ReactNode;
}

export function DashboardLayout({
  user,
  role,
  children,
}: DashboardLayoutProps) {
  const router = useRouter();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleOpenDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const handleCloseDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const handleSignOut = useCallback(async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error("Unable to sign out right now. Please try again.");
        return;
      }

      toast.success("Signed out successfully.");
      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Unable to sign out right now. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  }, [isSigningOut, router]);

  return (
    <div className="flex min-h-full bg-cream">
      <DashboardSidebar
        role={role}
        user={user}
        isSigningOut={isSigningOut}
        onSignOut={handleSignOut}
      />

      <MobileDashboardDrawer
        open={isDrawerOpen}
        role={role}
        user={user}
        isSigningOut={isSigningOut}
        onClose={handleCloseDrawer}
        onSignOut={handleSignOut}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar
          role={role}
          user={user}
          isSigningOut={isSigningOut}
          isDrawerOpen={isDrawerOpen}
          onOpenDrawer={handleOpenDrawer}
          onSignOut={handleSignOut}
        />
        <div className="relative isolate flex-1 overflow-x-clip px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 -z-10 size-80 rounded-full bg-lime/10 blur-3xl"
          />
          {children}
        </div>
      </div>
    </div>
  );
}
