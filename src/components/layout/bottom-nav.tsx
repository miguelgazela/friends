"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  PlusCircle,
  GitBranch,
  MoreHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "People", href: "/friends", icon: Users },
  { label: "Log", href: "/interactions/new", icon: PlusCircle, isCenter: true },
  { label: "Threads", href: "/threads", icon: GitBranch },
  { label: "More", href: "/settings", icon: MoreHorizontal },
];

function useKeyboardOpen() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    function onResize() {
      // When the keyboard opens, the visual viewport height shrinks
      // significantly compared to the window height.
      const heightDiff = window.innerHeight - viewport!.height;
      setIsOpen(heightDiff > 150);
    }

    viewport.addEventListener("resize", onResize);
    return () => viewport.removeEventListener("resize", onResize);
  }, []);

  return isOpen;
}

export function BottomNav() {
  const pathname = usePathname();
  const keyboardOpen = useKeyboardOpen();

  if (keyboardOpen) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex md:hidden border-t border-amber-100 bg-white/95 backdrop-blur-sm safe-bottom">
      <div className="flex w-full items-end justify-around px-1 pb-1 pt-1">
        {tabs.map((tab) => {
          const isActive =
            tab.href === "/interactions/new"
              ? pathname === "/interactions/new"
              : pathname === tab.href || pathname.startsWith(tab.href + "/");

          if (tab.isCenter) {
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="flex flex-col items-center justify-center -mt-3"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500 text-white shadow-lg shadow-amber-200 transition-transform active:scale-95">
                  <PlusCircle className="h-6 w-6" />
                </div>
                <span className="text-[10px] mt-0.5 font-medium text-amber-700">
                  {tab.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center justify-center py-1.5 px-2 min-w-[56px] transition-colors",
                isActive ? "text-amber-600" : "text-muted-foreground"
              )}
            >
              <tab.icon
                className={cn(
                  "h-5 w-5",
                  isActive ? "text-amber-600" : "text-muted-foreground"
                )}
              />
              <span
                className={cn(
                  "text-[10px] mt-0.5",
                  isActive ? "font-semibold text-amber-700" : "font-normal"
                )}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
