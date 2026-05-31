"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCurrentUser, logout } from "@/hooks/auth/useAuth";
import {
  LayoutDashboard,
  Zap,
  Radio,
  CircleDollarSign,
  Settings,
  CreditCard,
  LogOut,
  ChevronRight,
  Menu,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

interface NavItem {
  name: string;
  href: string;
  icon: React.ReactNode;
  badge?: string | number;
}

const navigation: NavItem[] = [
  {
    name: "Tableau de bord",
    href: "/dashboard",
    icon: <LayoutDashboard className="h-5 w-5 shrink-0" strokeWidth={2} />,
  },
  {
    name: "Flux de données",
    href: "/data-feeds",
    icon: <Zap className="h-5 w-5 shrink-0" strokeWidth={2} />,
  },
  {
    name: "Live broker",
    href: "/live-broker",
    icon: <Radio className="h-5 w-5 shrink-0" strokeWidth={2} />,
  },
  {
    name: "Offres",
    href: "/offers",
    icon: <CircleDollarSign className="h-5 w-5 shrink-0" strokeWidth={2} />,
  },
  {
    name: "Paiement",
    href: "/payment",
    icon: <CreditCard className="h-5 w-5 shrink-0" strokeWidth={2} />,
  },
  {
    name: "Paramètres",
    href: "/settings",
    icon: <Settings className="h-5 w-5 shrink-0" strokeWidth={2} />,
  },
];

const SIDEBAR_WIDTH = 260;
const SIDEBAR_COLLAPSED_WIDTH = 80;


function SidebarContent({
  collapsed,
  pathname,
  user: { user, isLoading },
  onLinkClick,
}: {
  collapsed: boolean;
  pathname: string;
  user: ReturnType<typeof useCurrentUser>;
  onLinkClick?: () => void;
}) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setShowUserMenu(false);
      }
    };
    if (showUserMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showUserMenu]);

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden px-3 py-6 bg-dark-green text-neon-green">
      <div className={cn("mb-8", collapsed ? "px-2" : "px-3")}>
        <Link
          href="/dashboard"
          className={cn(
            "flex",
            collapsed && "justify-center px-0"
          )}
          aria-label="Tableau de bord Tickwise"
          onClick={onLinkClick}
        >
          {!collapsed ? (
            <Image
              src="/assets/logos/Logo_vert_neon.png"
              alt="Tickwise"
              width={130}
              height={44}
              priority
              className="h-auto w-auto object-contain transition-opacity duration-200"
            />
          ) : (
            <Image
              src="/assets/logos/mini_logo.png"
              alt="Tickwise"
              width={40}
              height={40}
              priority
              className="h-9 w-9 object-contain transition-opacity duration-200"
            />
          )}
        </Link>
      </div>

      <nav
        className="flex-1 space-y-0.5 overflow-y-auto overflow-x-hidden"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(185, 255, 153, 0.2) transparent",
        }}
        aria-label="Menu de navigation"
      >
        {navigation.map((item) => {
          const isActive =
            pathname === item.href ||
            (pathname?.startsWith(item.href + "/") &&
              item.href !== "/dashboard");
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onLinkClick}
              className={cn(
                "group relative flex items-center gap-3 px-3 py-3 text-sm font-semibold transition-all duration-200",
                isActive ? "rounded-2xl" : "rounded-xl",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-green/50 focus-visible:ring-offset-2 focus-visible:ring-offset-dark-green",
                isActive
                  ? "text-dark-green"
                  : "text-lime-green hover:bg-white/10 ",
                collapsed && "justify-center px-3"
              )}
              aria-current={isActive ? "page" : undefined}
              title={collapsed ? item.name : undefined}
            >
              {isActive && (
                <>
                  <span
                    className="absolute inset-0 z-0 rounded-xl bg-lime-green"
                    aria-hidden
                  />
                  <span
                    className={cn(
                      "pointer-events-none absolute z-[1] top-1/2 w-[1.5px] -translate-y-1/2 rounded-md bg-dark-green",
                      collapsed
                        ? ""
                        : "left-0 h-8"
                    )}
                    aria-hidden
                  />
                </>
              )}
              <span
                className={cn(
                  "relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all duration-200",
                  isActive
                    ? "text-dark-green"
                    : "text-lime-green "
                )}
                aria-hidden
              >
                {item.icon}
              </span>

              {!collapsed && (
                <>
                  <span className="relative z-10 flex-1 truncate">
                    {item.name}
                  </span>
                  <div className="relative z-10 flex items-center gap-2">
                    {item.badge && (
                      <span className={cn(
                        "flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-semibold ring-1",
                        isActive ? "bg-dark-green/10 text-dark-green ring-dark-green/20" : "bg-neon-green/20 text-neon-green ring-neon-green/30"
                      )}>
                        {typeof item.badge === "number" && item.badge > 99
                          ? "99+"
                          : item.badge}
                      </span>
                    )}
                    {isActive && (
                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-dark-green transition-transform duration-200"
                        strokeWidth={2.5}
                        aria-hidden
                      />
                    )}
                  </div>
                </>
              )}

              {collapsed && item.badge && (
                <span className={cn(
                  "absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ring-2 ring-dark-green",
                  isActive ? "bg-dark-green text-lime-green" : "bg-neon-green text-dark-green"
                )}>
                  {typeof item.badge === "number" && item.badge > 9
                    ? "9+"
                    : item.badge}
                </span>
              )}

              {collapsed && (
                <div
                  className="pointer-events-none absolute left-full ml-2 z-50 rounded-lg bg-lime-green px-3 py-2 text-sm text-dark-green opacity-0 shadow-xl ring-1 ring-dark-green/20 transition-opacity duration-200 group-hover:opacity-100 whitespace-nowrap"
                  role="tooltip"
                >
                  <div className="flex items-center gap-2 font-semibold">
                    <span>{item.name}</span>
                    {item.badge && (
                      <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-dark-green/10 px-1 text-[10px] font-bold text-dark-green">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 h-2 w-2 rotate-45 bg-lime-green ring-1 ring-dark-green/20 -z-10" />
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-2 border-t border-neon-green/20 pt-5">
        <div className="relative" ref={userMenuRef}>
          {!mounted || isLoading ? (
            <div
              className={cn(
                "w-full flex items-center gap-3 rounded-xl bg-white/5 px-3 py-3 ring-1 ring-white/10 backdrop-blur-sm",
                collapsed && "justify-center px-3"
              )}
            >
              <Skeleton className="h-10 w-10 shrink-0 rounded-xl bg-white/10" />
              {!collapsed && (
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-24 bg-white/10" />
                  <Skeleton className="h-3 w-32 bg-white/10" />
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className={cn(
                "w-full flex items-center cursor-pointer gap-3 rounded-xl bg-white/5 hover:bg-white/10 px-3 py-3 ring-1 ring-white/10 backdrop-blur-sm transition-all duration-200 focus-visible:outline-none",
                collapsed && "justify-center px-3"
              )}
              aria-label="Menu utilisateur"
              aria-expanded={showUserMenu}
            >
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.2)] ring-1 ring-white/20 transition-all duration-200">
                <Image
                  src="/assets/images/avatar.jpg"
                  alt={user ? `${user.firstName} ${user.lastName}` : "Avatar"}
                  width={40}
                  height={40}
                  className="h-full w-full object-cover"
                />
              </div>
              {!collapsed && (
                <>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="truncate text-sm font-semibold text-white/90">
                      {user ? `${user.firstName} ${user.lastName}` : "—"}
                    </p>
                    <p className="truncate text-xs text-white/60">
                      {user?.email ?? ""}
                    </p>
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-white/60 transition-transform duration-200",
                      showUserMenu && "rotate-180"
                    )}
                    strokeWidth={2.5}
                  />
                </>
              )}
            </button>
          )}

          {showUserMenu && !collapsed && (
            <div className="absolute bottom-full left-0 mb-2 w-full rounded-xl ring-1 ring-white/10 shadow-2xl backdrop-blur-md animate-in fade-in-0 zoom-in-95 duration-200 overflow-hidden z-50">
              <div className="p-2 space-y-1">
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    logout();
                  }}
                  className="flex w-full items-center cursor-pointer gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-lime-green transition-all duration-200 hover:bg-lime-green hover:text-dark-green"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-inherit">
                    <LogOut className="h-4 w-4" strokeWidth={2.5} />
                  </span>
                  <span>Déconnexion</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {collapsed && (
          <Button
            onClick={logout}
            variant="ghost"
            className="group relative w-full justify-center rounded-xl px-3 py-3 text-lime-green transition-all duration-200 hover:bg-lime-green hover:text-dark-green"
            aria-label="Se déconnecter"
            title="Déconnexion"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-inherit transition-colors">
              <LogOut className="h-5 w-5" strokeWidth={2} />
            </span>
          </Button>
        )}
      </div>

      
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const user = useCurrentUser();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) setMobileOpen(false);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "b") {
        e.preventDefault();
        if (!isMobile) setIsCollapsed((prev) => !prev);
      }
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobile]);

  const sidebarWidth = isCollapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH;

  const sharedContentProps = { pathname, user };

  return (
    <>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <header className="fixed top-0 inset-x-0 z-40 lg:hidden box-border flex h-[calc(4rem+env(safe-area-inset-top,0px))] shrink-0 items-center justify-between border-b border-neon-green/15 bg-dark-green/95 px-4 pt-[env(safe-area-inset-top,0px)] shadow-[0_4px_24px_rgba(0,0,0,0.25)] backdrop-blur-md backdrop-saturate-150">
          <Link href="/dashboard" aria-label="Tableau de bord Tickwise">
            <Image
              src="/assets/logos/Logo_vert_neon.png"
              alt="Tickwise"
              width={100}
              height={34}
              priority
              className="h-6 w-auto object-contain"
            />
          </Link>

          <SheetTrigger asChild>
            <button
              className="flex h-11 w-11 min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-neon-green/25 bg-neon-green/10 text-neon-green shadow-inner shadow-black/10 transition-[background-color,border-color,transform] duration-200 active:scale-[0.97] hover:bg-neon-green/18 hover:border-neon-green/40"
              aria-label="Ouvrir le menu de navigation"
            >
              <Menu className="h-5 w-5" strokeWidth={2.5} />
            </button>
          </SheetTrigger>
        </header>

        <SheetContent
          side="left"
          showCloseButton={false}
          className="flex h-full max-h-[100dvh] w-[min(100vw-2.5rem,280px)] max-w-[280px] flex-col gap-0 border-r border-neon-green/10 bg-dark-green p-0 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]"
        >
          <SheetTitle className="sr-only">Menu de navigation</SheetTitle>
          <SidebarContent
            {...sharedContentProps}
            collapsed={false}
            onLinkClick={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <aside
        className="hidden lg:flex fixed left-0 top-0 z-40 h-screen flex-col bg-dark-green transition-all duration-300 ease-in-out"
        style={{ width: `${sidebarWidth}px` }}
        aria-label="Navigation principale"
      >
        <SidebarContent
          {...sharedContentProps}
          collapsed={isCollapsed}
        />
      </aside>

      {!isMobile && (
        <button
          onClick={() => setIsCollapsed((prev) => !prev)}
          className="group fixed z-50 hidden lg:flex h-6 w-6 items-center justify-center rounded-r-lg text-lime-green cursor-pointer bg-dark-green shadow-lg hover:shadow-xl"
          style={{
            left: `${sidebarWidth}px`,
            top: "50px",
            transition: "left 300ms ease-in-out",
          }}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" strokeWidth={2.5} />
          ) : (
            <PanelLeftClose className="h-4 w-4" strokeWidth={2.5} />
          )}
        </button>
      )}

      {!isMobile && (
        <style jsx global>{`
          main {
            margin-left: ${sidebarWidth}px !important;
            transition: margin-left 300ms ease-in-out;
          }
        `}</style>
      )}
    </>
  );
}
