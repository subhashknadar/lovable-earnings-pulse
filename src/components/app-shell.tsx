import { Link, useRouterState } from "@tanstack/react-router";
import { Bell, LayoutDashboard, Settings2, Search } from "lucide-react";
import { useState } from "react";
import { NOTIFICATIONS, hoursSince, tierLabel } from "@/lib/mock-data";
import { TierBadge } from "@/components/tier-badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [notifs] = useState(NOTIFICATIONS);
  const unread = notifs.filter((n) => n.unread).length;

  const navItem = (to: string, label: string, Icon: typeof LayoutDashboard, exact = false) => {
    const active = exact ? pathname === to : pathname.startsWith(to);
    return (
      <Link
        to={to}
        className={
          "inline-flex items-center gap-2 px-3 py-2 text-sm font-medium border-b-2 transition-colors " +
          (active
            ? "border-[var(--ey-yellow)] text-foreground"
            : "border-transparent text-muted-foreground hover:text-foreground")
        }
      >
        <Icon className="h-4 w-4" />
        {label}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-[var(--ey-grey)]">
      <header className="sticky top-0 z-30 bg-[var(--ey-charcoal)] text-primary-foreground">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-6 px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center bg-[var(--ey-yellow)] text-[var(--ey-charcoal)] font-black text-sm rounded-sm">
              EY
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-[11px] uppercase tracking-widest text-white/50">
                Financial Services
              </span>
              <span className="text-sm font-semibold">Earnings Insights Hub</span>
            </div>
          </Link>

          <div className="flex-1" />

          <div className="relative hidden md:block w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              placeholder="Search banks, tickers, themes…"
              className="h-9 w-full rounded-md border border-white/10 bg-white/5 pl-8 pr-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[var(--ey-yellow)]/60"
            />
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <button className="relative inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-white/10">
                <Bell className="h-[18px] w-[18px]" />
                {unread > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--ey-yellow)] px-1 text-[10px] font-bold text-[var(--ey-charcoal)]">
                    {unread}
                  </span>
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-96 p-0">
              <div className="flex items-center justify-between border-b px-4 py-2.5">
                <span className="text-sm font-semibold">Notifications</span>
                <span className="text-xs text-muted-foreground">{unread} unread</span>
              </div>
              <ScrollArea className="max-h-96">
                <ul className="divide-y">
                  {notifs.map((n) => (
                    <li key={n.id}>
                      <Link
                        to="/report/$bank/$quarter"
                        params={{ bank: n.bankId, quarter: n.quarter.replace(" ", "-") }}
                        search={{ tier: n.tier }}
                        className="flex gap-3 px-4 py-3 hover:bg-muted transition-colors"
                      >
                        <div
                          className={
                            "mt-1.5 h-2 w-2 shrink-0 rounded-full " +
                            (n.unread ? "bg-[var(--ey-yellow)]" : "bg-transparent")
                          }
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold truncate">
                              {n.bankName} · {n.quarter}
                            </span>
                            <TierBadge tier={n.tier} size="xs" />
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {n.message}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {tierLabel(n.tier)} · {hoursSince(n.time)}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            </PopoverContent>
          </Popover>
        </div>

        <nav className="mx-auto flex max-w-[1400px] items-center gap-1 px-4 bg-[var(--ey-charcoal-2)]">
          {navItem("/", "Dashboard", LayoutDashboard, true)}
          {navItem("/subscriptions", "My Subscriptions", Settings2)}
        </nav>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 py-8">{children}</main>

      <footer className="mx-auto max-w-[1400px] px-6 pb-8 pt-4 text-xs text-muted-foreground">
        © EY Financial Services · Internal analyst tool · AI-generated insights are advisory
        and subject to analyst validation.
      </footer>
    </div>
  );
}
