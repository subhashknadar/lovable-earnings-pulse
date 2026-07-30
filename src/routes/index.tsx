import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BANKS, latestTier, hoursSince, tierLabel, type Tier } from "@/lib/mock-data";
import { TierBadge } from "@/components/tier-badge";
import { AppShell } from "@/components/app-shell";
import { Search, Building2, TrendingUp, Clock } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Earnings Insights Hub" },
      {
        name: "description",
        content:
          "AI-generated banking earnings call insights across Flash, Summary, and Final tiers for EY account teams.",
      },
      { property: "og:title", content: "Dashboard — Earnings Insights Hub" },
      {
        property: "og:description",
        content: "Covered bank earnings coverage — tiered AI insights for EY analysts.",
      },
    ],
  }),
  component: Dashboard,
});

const TIER_FILTERS: { value: "all" | Tier; label: string }[] = [
  { value: "all", label: "All" },
  { value: "flash", label: "Flash" },
  { value: "summary", label: "Summary" },
  { value: "final", label: "Final" },
];

function Dashboard() {
  const [query, setQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<"all" | Tier>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BANKS.filter((b) => {
      if (
        q &&
        !b.name.toLowerCase().includes(q) &&
        !b.ticker.toLowerCase().includes(q) &&
        !b.sector.toLowerCase().includes(q)
      )
        return false;
      if (tierFilter !== "all") {
        const latest = latestTier(b.quarters[0]);
        if (latest !== tierFilter) return false;
      }
      return true;
    });
  }, [query, tierFilter]);

  const totalReports = BANKS.reduce(
    (acc, b) => acc + Object.keys(b.quarters[0].reports).length,
    0,
  );
  const finalCount = BANKS.filter((b) => b.quarters[0].reports.final).length;

  return (
    <AppShell>
      <div className="mb-8">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Coverage overview
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              Q2 2026 Earnings Insights
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Progressive AI-generated coverage across {BANKS.length} banks under EY analyst
              oversight.
            </p>
          </div>
          <div className="flex gap-3">
            <Stat label="Banks covered" value={BANKS.length} icon={Building2} />
            <Stat label="Reports available" value={totalReports} icon={TrendingUp} />
            <Stat label="Analyst-validated" value={finalCount} icon={Clock} accent />
          </div>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-64 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by bank name, ticker, or sector…"
            className="h-10 w-full rounded-md border border-border bg-card pl-9 pr-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--ey-yellow)]"
          />
        </div>
        <div className="flex items-center rounded-md border bg-card p-0.5 shadow-sm">
          {TIER_FILTERS.map((t) => (
            <button
              key={t.value}
              onClick={() => setTierFilter(t.value)}
              className={
                "px-3 py-1.5 text-xs font-medium rounded-[5px] transition-colors " +
                (tierFilter === t.value
                  ? "bg-[var(--ey-charcoal)] text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground")
              }
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((bank) => {
          const q = bank.quarters[0];
          const latest = latestTier(q);
          const tiers: Tier[] = ["flash", "summary", "final"];
          return (
            <Link
              key={bank.id}
              to="/report/$bank/$quarter"
              params={{ bank: bank.id, quarter: q.quarter.replace(" ", "-") }}
              search={{ tier: latest ?? "flash" }}
              className="group relative flex flex-col rounded-lg border bg-card p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 hover:border-[var(--ey-charcoal)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md font-bold text-white text-xs"
                    style={{ backgroundColor: bank.color }}
                  >
                    {bank.ticker}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold truncate">{bank.name}</h3>
                    <p className="text-[11px] text-muted-foreground">{bank.sector}</p>
                  </div>
                </div>
                {latest && <TierBadge tier={latest} />}
              </div>

              <div className="mt-4 pt-4 border-t">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                  Latest quarter
                </p>
                <p className="mt-0.5 text-base font-semibold">{q.quarter}</p>
                <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1.5">
                  <Clock className="h-3 w-3" />
                  Call {hoursSince(q.callDate)}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-1.5">
                {tiers.map((t) => {
                  const r = q.reports[t];
                  return (
                    <div
                      key={t}
                      className={
                        "rounded-[4px] px-2 py-1.5 text-[10px] text-center border " +
                        (r
                          ? "bg-[var(--ey-yellow)]/20 border-[var(--ey-yellow)] text-foreground font-semibold"
                          : "bg-muted border-dashed text-muted-foreground")
                      }
                      title={r ? `${tierLabel(t)} ready` : "Pending"}
                    >
                      {t === "flash" ? "T1" : t === "summary" ? "T2" : "T3"}
                    </div>
                  );
                })}
              </div>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-lg border border-dashed bg-card p-12 text-center text-sm text-muted-foreground">
          No banks match your filter.
        </div>
      )}
    </AppShell>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: number;
  icon: typeof Building2;
  accent?: boolean;
}) {
  return (
    <div
      className={
        "flex items-center gap-3 rounded-md border bg-card px-4 py-2.5 shadow-sm " +
        (accent ? "border-l-4 border-l-[var(--ey-yellow)]" : "")
      }
    >
      <Icon className="h-4 w-4 text-muted-foreground" />
      <div>
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
          {label}
        </p>
        <p className="text-lg font-semibold leading-tight">{value}</p>
      </div>
    </div>
  );
}
