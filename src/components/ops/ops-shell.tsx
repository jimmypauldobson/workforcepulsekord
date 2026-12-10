import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Truck,
  Clock3,
  ChartNoAxesCombined,
  MapPin,
  Users,
  Package,
  Settings,
  ChevronDown,
  Bell,
  ArrowUpRight,
  HardHat,
  LogOut,
  House,
  CalendarDays,
  Menu,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { useOps } from "./ops-context";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { initials, roleLabel } from "@/lib/ops/utils";
import logo from "@/assets/kord-logo.svg.asset.json";
const adminNav = [
  { to: "/", title: "Today", icon: LayoutDashboard },
  { to: "/requests", title: "Requests board", icon: Truck },
  { to: "/hours", title: "Hours", icon: Clock3 },
  { to: "/reports", title: "Reports", icon: ChartNoAxesCombined },
  { to: "/sites", title: "Sites", icon: MapPin },
  { to: "/people", title: "People", icon: Users },
  { to: "/items", title: "Request items", icon: Package },
  { to: "/settings", title: "Settings", icon: Settings },
] as const;
const workerNav = [
  { to: "/home", title: "Home", icon: House },
  { to: "/requests", title: "Requests", icon: Truck },
  { to: "/my-week", title: "My week", icon: CalendarDays },
] as const;
export function OpsShell({ children, title }: { children: ReactNode; title: string }) {
  const { snapshot, demo, error, user } = useOps();
  const routeLocation = useLocation();
  const path = routeLocation.pathname;
  const fromHub = new URLSearchParams(routeLocation.searchStr).get("from") === "hub";
  const [menu, setMenu] = useState(false);
  const nav = snapshot.role === "admin" ? adminNav : workerNav;
  const tabs = snapshot.role === "admin" ? adminNav.slice(0, 4) : workerNav;
  const navigation = (
    <>
      <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[1.4px] text-muted-foreground">
        {snapshot.role === "admin" ? "Workspace" : "My workspace"}
      </p>
      <nav className="space-y-1">
        {nav.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            onClick={() => setMenu(false)}
            className={`ops-nav ${path === n.to ? "active" : ""}`}
          >
            <n.icon />
            {n.title}
            {n.to === "/requests" && (
              <span
                className={`ml-auto rounded px-1.5 py-0.5 text-[10px] ${path === n.to ? "bg-primary-foreground/15" : "bg-secondary"}`}
              >
                {
                  snapshot.requests.filter((r) => !["delivered", "cancelled"].includes(r.status))
                    .length
                }
              </span>
            )}
          </Link>
        ))}
      </nav>
    </>
  );
  if (user && snapshot.profile.id !== user.id)
    return (
      <div className="auth-page">
        <p className="text-sm text-muted-foreground">Loading your workspace…</p>
      </div>
    );
  return (
    <div>
      <aside className="ops-sidebar">
        <div className="px-7 pb-7 pt-8">
          <img
            src={logo.url}
            alt="K Ord Paving & Groundworks"
            className="h-[54px] w-[160px] object-contain"
          />
          <div className="mt-5 flex items-center gap-2">
            <span className="text-lg font-bold">Kord Ops</span>
            <span className="rounded border border-border px-1.5 py-0.5 text-[9px] font-semibold text-muted-foreground">
              WORKFORCE
            </span>
          </div>
        </div>
        <div className="flex-1 px-4">{navigation}</div>
        <div className="mx-5 mb-5 border-t border-border pt-5">
          <div className="mb-5 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />{" "}
            {demo ? "Preview workspace" : "Workspace connected"}
          </div>
          <div className="flex items-center gap-3">
            <div className="avatar">{initials(snapshot.profile.full_name)}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{snapshot.profile.full_name}</p>
              <p className="text-xs text-muted-foreground">{roleLabel(snapshot.role)}</p>
            </div>
            {demo ? (
              <Button asChild variant="ghost" size="icon" title="Sign in">
                <Link to="/auth">
                  <ArrowUpRight />
                </Link>
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                title="Sign out"
                onClick={() => void supabase.auth.signOut()}
              >
                <LogOut />
              </Button>
            )}
          </div>
        </div>
      </aside>
      <main className="ops-main">
        <header className="ops-topbar">
          <div className="flex items-center gap-3">
            <img src={logo.url} alt="K Ord" className="h-9 w-24 object-contain md:hidden" />
            <span className="hidden text-sm text-muted-foreground md:inline">Kord Ops</span>
            <span className="hidden text-sm text-border md:inline">/</span>
            <span className="text-sm font-medium">{title}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-1.5 text-xs text-success sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              {demo ? "Sample workspace" : "Live updates"}
            </span>
            <Button asChild variant="ghost" size="icon" title="Open requests">
              <Link to="/requests">
                <Bell className="size-5" />
              </Link>
            </Button>
            {demo ? (
              <Button asChild variant="outline" className="hidden sm:inline-flex">
                <Link to="/auth">
                  Sign in <ArrowUpRight />
                </Link>
              </Button>
            ) : (
              <span className="avatar hidden sm:inline-flex">
                {initials(snapshot.profile.full_name)}
              </span>
            )}
            <Button
              variant="ghost"
              size="icon"
              title="Open navigation"
              className="md:hidden"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </Button>
          </div>
        </header>
        {demo && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-info-soft px-5 py-2 text-[11px] text-primary md:px-[34px]">
            <span>
              <span className="font-semibold">Preview workspace</span>
              <span className="mx-2 text-muted-foreground">·</span>Example data, not live site
              records
            </span>
            <Link to="/auth" className="flex items-center gap-1 font-semibold">
              Set up your workspace <ArrowUpRight className="size-3" />
            </Link>
          </div>
        )}
        {error && (
          <div role="alert" className="bg-danger-soft px-6 py-4 text-sm text-destructive">
            {error}
            <Button variant="link" asChild>
              <Link to="/auth">Sign in again</Link>
            </Button>
          </div>
        )}
        <div className="ops-content page-enter">
          {fromHub && (
            <a
              href="https://KORD-HUB-URL"
              className="mb-5 inline-flex text-xs text-muted-foreground"
            >
              ← Kord Apps
            </a>
          )}
          {children}
        </div>
        <footer className="hidden items-center justify-between border-t border-border px-[34px] py-5 text-[11px] text-muted-foreground md:flex">
          <span>K Ord Paving & Groundworks</span>
          <span>
            Kord Ops <span className="mx-2">·</span> Built for the working day
          </span>
        </footer>
      </main>
      <nav className="mobile-tabs">
        {tabs.map((n) => (
          <Link key={n.to} to={n.to} className={path === n.to ? "active" : ""}>
            <n.icon />
            <span>{n.title === "Requests board" ? "Requests" : n.title}</span>
          </Link>
        ))}
        {snapshot.role === "admin" && (
          <Button
            variant="ghost"
            className="min-h-[52px] flex-col gap-1 px-3 text-[10px]"
            onClick={() => setMenu(!menu)}
          >
            <Menu />
            More
          </Button>
        )}
      </nav>
      {menu && (
        <div className="fixed inset-x-0 bottom-[75px] top-[70px] z-40 overflow-y-auto bg-card p-6 md:hidden">
          {navigation}
          <Button asChild variant="outline" size="touch" className="mt-6 w-full">
            <Link to="/auth">
              {demo ? "Sign in" : "My account"} <ArrowUpRight />
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
