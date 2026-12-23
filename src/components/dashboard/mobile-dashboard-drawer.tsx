"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { DashboardSidebarContent } from "@/components/dashboard/dashboard-sidebar";
import type { NavbarUser } from "@/components/layout/profile-menu";
import type { UserRole } from "@/lib/roles";

export interface MobileDashboardDrawerProps {
  open: boolean;
  role: UserRole;
  user?: NavbarUser;
  isSigningOut: boolean;
  onClose: () => void;
  onSignOut: () => Promise<void>;
}

export function MobileDashboardDrawer({
  open,
  role,
  user,
  isSigningOut,
  onClose,
  onSignOut,
}: MobileDashboardDrawerProps) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          id="mobile-dashboard-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard navigation"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.1 : 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-charcoal/45 backdrop-blur-xs"
          />

          {/* Drawer panel */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { x: "-100%" }}
            animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { x: "-100%" }}
            transition={{
              duration: shouldReduceMotion ? 0.12 : 0.25,
              ease: "easeOut",
            }}
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-forest/10 bg-sidebar shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dashboard navigation"
              className="absolute top-3.5 right-3.5 inline-flex size-9 items-center justify-center rounded-full border border-forest/10 bg-card/85 text-charcoal/80 shadow-[0_1px_2px_rgba(23,76,53,0.04)] transition-colors hover:border-forest/25 hover:bg-lime/20 hover:text-forest focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <X className="size-5" aria-hidden="true" />
            </button>

            <DashboardSidebarContent
              role={role}
              user={user}
              isSigningOut={isSigningOut}
              onSignOut={async () => {
                await onSignOut();
                onClose();
              }}
              onNavigate={onClose}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
