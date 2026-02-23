"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Plus,
  Search,
  X,
  LayoutDashboard,
  Users,
  MessageCircle,
  GitBranch,
  CircleDot,
  Bell,
  Settings,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

const mobileNavItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My People", href: "/friends", icon: Users },
  { label: "Interactions", href: "/interactions", icon: MessageCircle },
  { label: "Threads", href: "/threads", icon: GitBranch },
  { label: "Circles", href: "/circles", icon: CircleDot },
  { label: "Reminders", href: "/reminders", icon: Bell },
  { label: "Settings", href: "/settings", icon: Settings },
];

interface TopBarProps {
  user: {
    email?: string;
    user_metadata?: {
      full_name?: string;
    };
  };
}

function getInitials(name?: string, email?: string): string {
  if (name) {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }
  if (email) {
    return email[0].toUpperCase();
  }
  return "?";
}

export function TopBar({ user }: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const initials = getInitials(user.user_metadata?.full_name, user.email);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <>
      <header className="flex items-center justify-between h-14 px-4 border-b border-amber-100 bg-white/80 backdrop-blur-sm shrink-0">
        {/* Left: Mobile hamburger */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-amber-700 hover:bg-amber-50"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </Button>

          {/* Desktop: spacer or future breadcrumb */}
          <div className="hidden md:block" />
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-amber-700 hover:bg-amber-50"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </Button>

          <Button
            asChild
            size="sm"
            className="hidden sm:inline-flex bg-amber-500 hover:bg-amber-600 text-white"
          >
            <Link href="/interactions/new">
              <Plus className="h-4 w-4 mr-1" />
              Log Interaction
            </Link>
          </Button>

          {/* Mobile: compact log button */}
          <Button
            asChild
            size="icon"
            className="sm:hidden bg-amber-500 hover:bg-amber-600 text-white"
          >
            <Link href="/interactions/new" aria-label="Log interaction">
              <Plus className="h-4 w-4" />
            </Link>
          </Button>

          {/* Mobile: user avatar linking to settings */}
          <Link href="/settings" className="md:hidden">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-amber-200 text-amber-800 text-xs font-medium">
                {initials}
              </AvatarFallback>
            </Avatar>
          </Link>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Slide-out sidebar */}
          <aside className="absolute inset-y-0 left-0 w-72 bg-amber-50/95 backdrop-blur-md shadow-xl flex flex-col animate-in slide-in-from-left duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white font-bold text-sm">
                  MP
                </div>
                <span className="text-xl font-bold text-amber-700 tracking-tight">
                  My People
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(false)}
                className="text-amber-700 hover:bg-amber-100"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 space-y-1">
              {mobileNavItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                      isActive
                        ? "bg-amber-100 text-amber-900 font-semibold"
                        : "text-muted-foreground hover:bg-amber-50 hover:text-amber-800"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "h-5 w-5",
                        isActive ? "text-amber-600" : "text-muted-foreground"
                      )}
                    />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Bottom: sign out */}
            <div className="border-t border-amber-100 p-3">
              <Separator className="mb-3 bg-amber-100" />
              <button
                onClick={handleSignOut}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-destructive hover:bg-red-50 w-full transition-colors"
              >
                <LogOut className="h-5 w-5" />
                Sign out
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
