import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { z } from "zod";
import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { TierBadge } from "@/components/tier-badge";
import {
  findBank,
  findQuarter,
  tierLabel,
  hoursSince,
  type Tier,
  type Report,
  type Bank,
  type BankQuarter,
  type FinancialRow,
} from "@/lib/mock-data";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ArrowLeft,
  ArrowUpDown,
  Clock,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";

const tierSchema = z.enum(["flash", "summary", "final"]).optional();

export const Route = createFileRoute("/report/$bank/$quarter")({
  validateSearch: (s) => ({ tier: tierSchema.parse(s.tier) }),
  loader: ({ params }) => {
    const bank = findBank(params.bank);
    if (!bank) throw notFound();
    const q = findQuarter(bank, params.quarter);
    if (!q) throw notFound();
    return { bank, q };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Report — Earnings Insights Hub" }] };
    }
    const { bank, q } = loaderData;
    return {
      meta: [
        { title: `${bank.name} ${q.quarter} — Earnings Insights Hub` },
        {
          name: "description",
          content: `AI-generated earnings insights for ${bank.name} (${bank.ticker}) ${q.quarter}.`,
        },
        { property: "og:title", content: `${bank.name} ${q.quarter} — Earnings Insights` },
        {
          property: "og:description",
          content: `Tiered AI-generated earnings coverage for ${bank.name}.`,
        },
      ],
    };
  },
  component: ReportView,
});

const TIER_ORDER: Tier[] = ["flash", "summary", "final"];

function ReportView() {
  const loaderData = Route.useLoaderData() as { bank: Bank; q: BankQuarter };
  const { bank, q } = loaderData;
  const search = Route.useSearch() as { tier?: Tier };
  const navigate = Route.useNavigate();

  const availableTiers = TIER_ORDER.filter((t) => q.reports[t]);
  const activeTier: Tier =
    (search.tier && q.reports[search.tier] ? search.tier : availableTiers[0]) || "flash";
  const report = q.reports[activeTier] as Report;

  return (
    <AppShell>
      <div className="mb-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to coverage
        </Link>
      </div>

      <header className="flex items-start justify-between gap-6 flex-wrap">
        <div className="flex items-start gap-4">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-md font-bold text-white text-sm shrink-0"
            style={{ backgroundColor: bank.color }}
          >
            {bank.ticker}
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              {bank.sector}
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              {bank.name}{" "}
              <span className="font-normal text-muted-foreground">· {q.quarter}</span>
            </h1>
            <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1.5">
              <Clock className="h-3 w-3" />
              Earnings call {hoursSince(q.callDate)} · Source provider:{" "}
              <span className="font-medium text-foreground">{report.sourceProvider}</span>
            </p>
          </div>
        </div>
      </header>

      {/* Tier tabs */}
      <div className="mt-6 flex items-center gap-2 rounded-lg border bg-card p-1.5 shadow-sm w-fit">
        {TIER_ORDER.map((t) => {
          const has = !!q.reports[t];
          const active = t === activeTier;
          const eta = q.estimatedReady[t];
          return (
            <button
              key={t}
              disabled={!has}
              onClick={() => navigate({ search: { tier: t }, replace: true })}
              className={
                "group flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-all " +
                (active
                  ? "bg-[var(--ey-charcoal)] text-primary-foreground shadow"
                  : has
                  ? "text-foreground hover:bg-muted"
                  : "text-muted-foreground/60 cursor-not-allowed")
              }
              title={!has && eta ? `Estimated ready ${new Date(eta).toLocaleString()}` : ""}
            >
              <TierBadge tier={t} size="xs" />
              <span>{tierLabel(t)}</span>
              {!has && eta && (
                <span className="text-[10px] text-muted-foreground/80 ml-1">
                  ETA {new Date(eta).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Validation banner */}
      <ValidationBanner report={report} />

      {/* Sections */}
      <div className="mt-6 space-y-4">
        <Section
          id="exec"
          title="Executive Smart Summary"
          index={1}
          copyText={`${report.sections.execSummary.performance}\n\n${report.sections.execSummary.strategy}`}
          report={report}
        >
          <div className="grid gap-4 md:grid-cols-2">
            <SubBlock heading="Financial performance & outlook">
              {report.sections.execSummary.performance}
            </SubBlock>
            <SubBlock heading="Strategy / transformation">
              {report.sections.execSummary.strategy}
            </SubBlock>
          </div>
        </Section>

        <Section
          id="strategic"
          title="Recent Strategic Developments"
          index={2}
          copyText={report.sections.strategicDevelopments
            .map((g) => `${g.theme}\n- ${g.bullets.join("\n- ")}`)
            .join("\n\n")}
          report={report}
        >
          <div className="grid gap-3 md:grid-cols-2">
            {report.sections.strategicDevelopments.map((g) => (
              <div key={g.theme} className="rounded-md border bg-muted/30 p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--ey-charcoal)]">
                  {g.theme}
                </p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {g.bullets.map((b, i) => (
                    <li key={i} className="flex gap-2 text-muted-foreground">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--ey-yellow)]" />
                      <span className="text-foreground/90 leading-relaxed">{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section
          id="qa"
          title="Key Q&A Themes"
          index={3}
          copyText={report.sections.qaThemes
            .map((qa) => `${qa.theme}\nQ (${qa.analystName}): ${qa.analyst}\nA: ${qa.response}`)
            .join("\n\n")}
          report={report}
        >
          <div className="space-y-3">
            {report.sections.qaThemes.map((qa, i) => (
              <div key={i} className="rounded-md border bg-card p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="rounded-full bg-[var(--ey-yellow)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                    {qa.theme}
                  </span>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
                      Analyst question · {qa.analystName}
                    </p>
                    <p className="text-sm leading-relaxed">{qa.analyst}</p>
                  </div>
                  <div className="border-l-2 border-[var(--ey-yellow)] pl-3">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
                      Management response
                    </p>
                    <p className="text-sm leading-relaxed text-foreground/90">
                      {qa.response}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section
          id="fin"
          title="Financial Performance"
          index={4}
          copyText={report.sections.financialTable
            .map((r) => `${r.kpi}\t${r.current}\t${r.prior}\t${r.yoy}`)
            .join("\n")}
          report={report}
        >
          <FinancialTable rows={report.sections.financialTable} report={report} />
        </Section>

        <Section
          id="outlook"
          title="Outlook / Guidance"
          index={5}
          copyText={report.sections.outlook}
          report={report}
        >
          <p className="text-sm leading-relaxed text-foreground/90">
            {report.sections.outlook}
          </p>
        </Section>
      </div>
    </AppShell>
  );
}

function ValidationBanner({ report }: { report: Report }) {
  if (report.validationStatus === "validated") {
    return (
      <div className="mt-6 flex items-start gap-3 rounded-lg border border-[var(--validated)]/30 bg-[var(--validated)]/10 px-4 py-3">
        <CheckCircle2 className="h-5 w-5 text-[var(--validated)] mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-[var(--validated)]">
            Analyst Validated
          </p>
          <p className="text-xs text-foreground/80">
            Financials cross-checked against {report.sourceProvider}. Generated{" "}
            {new Date(report.generatedAt).toLocaleString()}.
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="mt-6 flex items-start gap-3 rounded-lg border border-[var(--ey-yellow)] bg-[var(--ey-yellow)]/25 px-4 py-3">
      <AlertTriangle className="h-5 w-5 text-[var(--ey-charcoal)] mt-0.5" />
      <div>
        <p className="text-sm font-semibold">Unvalidated — figures subject to revision</p>
        <p className="text-xs text-foreground/80">
          {tierLabel(report.tier)} generated {new Date(report.generatedAt).toLocaleString()}{" "}
          from {report.tier === "flash" ? "news wires only" : "news + transcript"}. Final
          analyst validation pending.
        </p>
      </div>
    </div>
  );
}

function Section({
  id,
  title,
  index,
  children,
  copyText,
  report,
}: {
  id: string;
  title: string;
  index: number;
  children: React.ReactNode;
  copyText: string;
  report: Report;
}) {
  const [open, setOpen] = useState(true);
  const copy = () => {
    navigator.clipboard.writeText(copyText);
    toast.success(`${title} copied to clipboard`);
  };
  const download = () => {
    toast.info("PDF export queued — this is a prototype");
  };
  return (
    <section id={id} className="rounded-lg border bg-card shadow-sm">
      <header className="flex items-center justify-between gap-3 border-b px-5 py-3">
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-3 text-left group flex-1 min-w-0"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--ey-yellow)] text-[var(--ey-charcoal)] text-[11px] font-bold">
            {index}
          </span>
          <h2 className="text-base font-semibold truncate">{title}</h2>
          {open ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
          )}
        </button>
        <div className="flex items-center gap-1">
          <SourceTag report={report} />
          <button
            onClick={copy}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Copy className="h-3 w-3" />
            Copy
          </button>
          <button
            onClick={download}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Download className="h-3 w-3" />
            PDF
          </button>
        </div>
      </header>
      {open && <div className="px-5 py-5">{children}</div>}
    </section>
  );
}

function SourceTag({ report }: { report: Report }) {
  return (
    <TooltipProvider delayDuration={100}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex items-center rounded-md border border-dashed px-2 py-0.5 text-[10px] font-medium text-muted-foreground cursor-help">
            {report.sourceProvider}
          </span>
        </TooltipTrigger>
        <TooltipContent side="left" className="max-w-xs">
          <p className="text-xs">
            <strong>Source:</strong> {report.sourceProvider}
            <br />
            <strong>Tier:</strong> {tierLabel(report.tier)}
            <br />
            <strong>Generated:</strong>{" "}
            {new Date(report.generatedAt).toLocaleString()}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function SubBlock({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border-l-2 border-[var(--ey-yellow)] bg-muted/30 p-4">
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
        {heading}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-foreground/90">{children}</p>
    </div>
  );
}

type SortKey = keyof FinancialRow | null;

function FinancialTable({ rows, report }: { rows: FinancialRow[]; report: Report }) {
  const [sortKey, setSortKey] = useState<SortKey>(null);
  const [asc, setAsc] = useState(true);
  const sorted = [...rows].sort((a, b) => {
    if (!sortKey) return 0;
    const av = String(a[sortKey] ?? "");
    const bv = String(b[sortKey] ?? "");
    return asc ? av.localeCompare(bv) : bv.localeCompare(av);
  });
  const toggle = (k: SortKey) => {
    if (sortKey === k) setAsc(!asc);
    else {
      setSortKey(k);
      setAsc(true);
    }
  };
  const Th = ({ k, label, right }: { k: SortKey; label: string; right?: boolean }) => (
    <th
      onClick={() => toggle(k)}
      className={
        "sticky top-0 z-10 cursor-pointer border-b bg-muted/60 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground " +
        (right ? "text-right" : "text-left")
      }
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <ArrowUpDown className="h-2.5 w-2.5 opacity-40" />
      </span>
    </th>
  );
  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <Th k="kpi" label="KPI" />
            <Th k="current" label="Current Q" right />
            <Th k="prior" label="Prior Comp" right />
            <Th k="yoy" label="YoY Δ" right />
            <Th k={"drivers" as SortKey} label="Key Drivers" />
            <Th k="source" label="Source" />
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={r.kpi} className="border-b last:border-0 hover:bg-muted/40">
              <td className="px-3 py-2.5 font-semibold whitespace-nowrap">{r.kpi}</td>
              <td className="px-3 py-2.5 text-right font-mono tabular-nums">{r.current}</td>
              <td className="px-3 py-2.5 text-right font-mono tabular-nums text-muted-foreground">
                {r.prior}
              </td>
              <td
                className={
                  "px-3 py-2.5 text-right font-mono tabular-nums font-semibold " +
                  (r.yoy.startsWith("-")
                    ? "text-destructive"
                    : "text-[var(--validated)]")
                }
              >
                {r.yoy}
              </td>
              <td className="px-3 py-2.5 text-xs text-muted-foreground max-w-xs">
                {r.drivers}
              </td>
              <td className="px-3 py-2.5">
                <TooltipProvider delayDuration={100}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="inline-flex items-center rounded-sm border bg-muted px-1.5 py-0.5 text-[10px] font-medium cursor-help">
                        {r.source}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side="left">
                      <p className="text-xs">
                        <strong>{r.source}</strong>
                        <br />
                        {tierLabel(report.tier)} ·{" "}
                        {new Date(report.generatedAt).toLocaleString()}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
