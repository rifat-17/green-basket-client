"use client"

import { useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { LucideIcon } from "lucide-react"
import { Loader2, LogIn, LogOut, UserPlus, UserRound } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { NavbarUser } from "@/components/layout/profile-menu"
import { formatCartCount } from "@/components/layout/cart-link"
import { isRouteActive } from "@/lib/navigation"
import { getInitials } from "@/lib/user"
import { cn } from "@/lib/utils"

export interface MobileNavLink {
  label: string
  href: string
  icon: LucideIcon
  active: boolean
  badge?: number
}

interface MobileMenuProps {
  id: string
  open: boolean
  links: MobileNavLink[]
  user: NavbarUser | null
  profileHref?: string
  isPending: boolean
  isSigningOut: boolean
  onClose: () => void
  onSignOut: () => Promise<void>
}

const rowClassName =
  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

function getRowStateClassName(active: boolean): string {
  return active ? "bg-forest/10 text-forest" : "text-charcoal/80 hover:bg-forest/5 hover:text-forest"
}

export function MobileMenu({
  id,
  open,
  links,
  user,
  profileHref = "/dashboard/customer/profile",
  isPending,
  isSigningOut,
  onClose,
  onSignOut,
}: MobileMenuProps) {
  const pathname = usePathname()

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      id={id}
      className="animate-in border-t border-border/80 bg-cream duration-200 fade-in-0 slide-in-from-top-2 lg:hidden"
    >
      <nav
        aria-label="Mobile navigation"
        className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
      >
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={onClose}
            aria-current={link.active ? "page" : undefined}
            className={cn(rowClassName, getRowStateClassName(link.active))}
          >
            <link.icon className="size-5 shrink-0" aria-hidden="true" />
            <span className="flex-1">{link.label}</span>
            {typeof link.badge === "number" && link.badge > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-lime px-1.5 text-[11px] leading-none font-bold text-forest">
                {formatCartCount(link.badge)}
              </span>
            )}
          </Link>
        ))}

        <div className="my-2 h-px bg-border" aria-hidden="true" />

        {isPending ? (
          <div className="flex flex-col gap-2 px-1 py-1" aria-hidden="true">
            <div className="h-11 animate-pulse rounded-xl bg-forest/10" />
            <div className="h-11 animate-pulse rounded-xl bg-forest/10" />
          </div>
        ) : user ? (
          <>
            <div className="flex items-center gap-3 px-3 py-2">
              <Avatar className="size-9">
                <AvatarImage src={user.image ?? undefined} alt={user.name ?? "Account"} />
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-charcoal">{user.name?.trim() || "Account"}</p>
                {user.email && <p className="truncate text-xs text-muted-foreground">{user.email}</p>}
              </div>
            </div>

            <Link
              href={profileHref}
              onClick={onClose}
              aria-current={isRouteActive(pathname, profileHref) ? "page" : undefined}
              className={cn(rowClassName, getRowStateClassName(isRouteActive(pathname, profileHref)))}
            >
              <UserRound className="size-5 shrink-0" aria-hidden="true" />
              Profile
            </Link>

            <button
              type="button"
              onClick={() => void onSignOut()}
              disabled={isSigningOut}
              className={cn(
                rowClassName,
                "w-full text-left text-destructive hover:bg-destructive/10 disabled:pointer-events-none disabled:opacity-60"
              )}
            >
              {isSigningOut ? (
                <Loader2 className="size-5 shrink-0 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="size-5 shrink-0" aria-hidden="true" />
              )}
              {isSigningOut ? "Signing out…" : "Logout"}
            </button>
          </>
        ) : (
          <>
            <Link
              href="/login"
              onClick={onClose}
              aria-current={isRouteActive(pathname, "/login") ? "page" : undefined}
              className={cn(rowClassName, getRowStateClassName(isRouteActive(pathname, "/login")))}
            >
              <LogIn className="size-5 shrink-0" aria-hidden="true" />
              Login
            </Link>

            <Link
              href="/register"
              onClick={onClose}
              className={cn(buttonVariants({ size: "lg" }), "mt-1 h-11 w-full rounded-xl font-semibold")}
            >
              <UserPlus aria-hidden="true" />
              Register
            </Link>
          </>
        )}
      </nav>
    </div>
  )
}
