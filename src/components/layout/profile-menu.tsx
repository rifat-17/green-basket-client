"use client"

import Link from "next/link"
import { ChevronDown, Loader2, LogOut, UserRound } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getInitials } from "@/lib/user"

export interface NavbarUser {
  name?: string | null
  email?: string | null
  image?: string | null
}

interface ProfileMenuProps {
  user: NavbarUser
  profileHref: string
  isSigningOut: boolean
  onSignOut: () => Promise<void>
}

export function ProfileMenu({ user, profileHref, isSigningOut, onSignOut }: ProfileMenuProps) {
  const displayName = user.name?.trim() || "Account"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open profile menu"
        className="group inline-flex items-center gap-2 rounded-full border border-border/80 bg-white/70 py-1 pr-2.5 pl-1 transition-colors duration-200 hover:border-forest/25 hover:bg-white data-popup-open:border-forest/25 data-popup-open:bg-white"
      >
        <Avatar className="size-8">
          <AvatarImage src={user.image ?? undefined} alt={displayName} />
          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
        </Avatar>
        <span className="hidden max-w-28 truncate text-sm font-medium text-charcoal sm:inline">{displayName}</span>
        <ChevronDown
          className="size-4 text-muted-foreground transition-transform duration-200 group-data-popup-open:rotate-180"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={10} className="w-64">
        <DropdownMenuLabel className="flex items-center gap-3 py-2">
          <Avatar className="size-9">
            <AvatarImage src={user.image ?? undefined} alt={displayName} />
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-charcoal">{displayName}</p>
            {user.email && <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>}
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuLinkItem render={<Link href={profileHref} />} closeOnClick className="text-charcoal">
          <UserRound aria-hidden="true" />
          Profile
        </DropdownMenuLinkItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          disabled={isSigningOut}
          onClick={() => void onSignOut()}
          className="text-destructive data-highlighted:bg-destructive/10 data-highlighted:text-destructive"
        >
          {isSigningOut ? <Loader2 className="animate-spin" aria-hidden="true" /> : <LogOut aria-hidden="true" />}
          {isSigningOut ? "Signing out…" : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
