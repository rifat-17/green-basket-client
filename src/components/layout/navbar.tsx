"use client"

import { useCallback, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Home, LayoutDashboard, Leaf, Menu as MenuIcon, ShoppingCart, Store, X } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { CartLink, getSafeCartCount } from "@/components/layout/cart-link"
import { MobileMenu, type MobileNavLink } from "@/components/layout/mobile-menu"
import { ProfileMenu, type NavbarUser } from "@/components/layout/profile-menu"
import { useCart } from "@/context/cart-context"
import { authClient, useSession } from "@/lib/auth-client"
import { isDashboardRoute, isRouteActive } from "@/lib/navigation"
import { getDashboardRoute, normalizeUserRole } from "@/lib/roles"
import { cn } from "@/lib/utils"

export interface NavbarProps {
  /** Total product quantity in the cart. Defaults to 0 until cart state is connected. */
  cartCount?: number
}

interface NavLinkItem {
  label: string
  href: string
  active: boolean
}

const navLinkBase =
  "inline-flex items-center rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

function getNavLinkClassName(active: boolean): string {
  return active ? "bg-forest/10 text-forest" : "text-charcoal/75 hover:bg-forest/5 hover:text-forest"
}

function Brand() {
  return (
    <Link
      href="/"
      aria-label="GreenBasket home"
      className="group inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-forest text-lime shadow-sm shadow-forest/20 transition-transform duration-200 group-hover:scale-105">
        <Leaf className="size-5" strokeWidth={2.25} aria-hidden="true" />
      </span>
      <span className="text-xl font-bold tracking-tight text-forest">
        Green<span className="text-charcoal">Basket</span>
      </span>
    </Link>
  )
}

export function Navbar({ cartCount }: NavbarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const { totalCount } = useCart()

  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null)
  const [isSigningOut, setIsSigningOut] = useState(false)

  const safeCartCount = getSafeCartCount(cartCount ?? totalCount)
  const sessionUser = session?.user ?? null
  const user: NavbarUser | null = sessionUser
    ? { name: sessionUser.name, email: sessionUser.email, image: sessionUser.image }
    : null
  const role = normalizeUserRole(sessionUser ? (sessionUser as { role?: unknown }).role : undefined)
  const dashboardHref = getDashboardRoute(role)
  const profileHref = `${dashboardHref}/profile`

  const primaryLinks: NavLinkItem[] = [
    { label: "Home", href: "/", active: isRouteActive(pathname, "/") },
    { label: "Shop", href: "/shop", active: isRouteActive(pathname, "/shop") },
    ...(user
      ? [{ label: "Dashboard", href: dashboardHref, active: isDashboardRoute(pathname) }]
      : []),
  ]

  const mobileLinks: MobileNavLink[] = [
    { label: "Home", href: "/", icon: Home, active: isRouteActive(pathname, "/") },
    { label: "Shop", href: "/shop", icon: Store, active: isRouteActive(pathname, "/shop") },
    ...(user
      ? [{ label: "Dashboard", href: dashboardHref, icon: LayoutDashboard, active: isDashboardRoute(pathname) }]
      : []),
    { label: "Cart", href: "/dashboard/customer/cart", icon: ShoppingCart, active: isRouteActive(pathname, "/dashboard/customer/cart"), badge: safeCartCount },
  ]

  const isMobileOpen = mobileOpenPath === pathname

  const closeMobile = useCallback(() => setMobileOpenPath(null), [])

  const toggleMobile = () => {
    setMobileOpenPath((current) => (current === pathname ? null : pathname))
  }

  const handleSignOut = useCallback(async () => {
    setIsSigningOut(true)
    try {
      const { error } = await authClient.signOut()
      if (error) {
        console.error("Unable to sign out:", error)
        return
      }
      setMobileOpenPath(null)
      router.replace("/")
      router.refresh()
    } catch (error) {
      console.error("Unable to sign out:", error)
    } finally {
      setIsSigningOut(false)
    }
  }, [router])

  if (isDashboardRoute(pathname)) {
    return null
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-cream/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[4.5rem] lg:px-8">
        <div className="flex items-center gap-8">
          <Brand />

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {primaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={link.active ? "page" : undefined}
                className={cn(navLinkBase, getNavLinkClassName(link.active))}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <CartLink count={safeCartCount} />

          <div className="hidden items-center gap-2 lg:flex">
            {isPending ? (
              <div className="h-10 w-28 animate-pulse rounded-full bg-forest/10" aria-hidden="true" />
            ) : user ? (
              <ProfileMenu user={user} profileHref={profileHref} isSigningOut={isSigningOut} onSignOut={handleSignOut} />
            ) : (
              <>
                <Link
                  href="/login"
                  aria-current={isRouteActive(pathname, "/login") ? "page" : undefined}
                  className={cn(navLinkBase, getNavLinkClassName(isRouteActive(pathname, "/login")))}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className={cn(buttonVariants({ size: "lg" }), "h-10 rounded-full px-5 font-semibold shadow-sm")}
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={toggleMobile}
            aria-expanded={isMobileOpen}
            aria-controls="mobile-navigation"
            aria-label={isMobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex size-10 items-center justify-center rounded-full text-charcoal transition-colors duration-200 hover:bg-forest/10 hover:text-forest focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden"
          >
            {isMobileOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <MenuIcon className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <MobileMenu
        id="mobile-navigation"
        open={isMobileOpen}
        links={mobileLinks}
        user={user}
        profileHref={profileHref}
        isPending={isPending}
        isSigningOut={isSigningOut}
        onClose={closeMobile}
        onSignOut={handleSignOut}
      />
    </header>
  )
}
