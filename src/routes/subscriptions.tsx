import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { BANKS, type Provider, type Tier } from "@/lib/mock-data";
import { Plus, Trash2, Search, Mail, Monitor } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/subscriptions")({
  head: () => ({
    meta: [
      { title: "My Subscriptions — Earnings Insights Hub" },
      {
        name: "description",
        content:
          "Configure tier subscriptions, preferred data providers, section filters, and delivery channels for covered banks.",
      },
      { property: "og:title", content: "My Subscriptions — Earnings Insights Hub" },
      {
        property: "og:description",
        content: "Manage watchlist and delivery preferences.",
      },
    ],
  }),
  component: SubscriptionsPage,
});

const SECTIONS = [
  { id: "execSummary", label: "Executive Summary" },
  { id: "strategicDevelopments", label: "Strategic Developments" },
  { id: "qaThemes", label: "Q&A Themes" },
  { id: "financialTable", label: "Financial Table" },
  { id: "outlook", label: "Outlook / Guidance" },
];

interface Subscription {
  bankId: string;
  tiers: Record<Tier, boolean>;
  provider: Provider;
  sections: Record<string, boolean>;
  emailAlerts: boolean;
}

function defaultSub(bankId: string): Subscription {
  return {
    bankId,
    tiers: { flash: true, summary: true, final: true },
    provider: "LSEG",
    sections: Object.fromEntries(SECTIONS.map((s) => [s.id, true])),
    emailAlerts: false,
  };
}

function SubscriptionsPage() {
  const [subs, setSubs] = useState<Subscription[]>(() =>
    BANKS.slice(0, 3).map((b) => defaultSub(b.id)),
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState("");

  const availableToAdd = BANKS.filter(
    (b) =>
      !subs.find((s) => s.bankId === b.id) &&
      (b.name.toLowerCase().includes(pickerQuery.toLowerCase()) ||
        b.ticker.toLowerCase().includes(pickerQuery.toLowerCase())),
  );

  const update = (bankId: string, patch: Partial<Subscription>) => {
    setSubs((cur) => cur.map((s) => (s.bankId === bankId ? { ...s, ...patch } : s)));
  };
  const toggleTier = (bankId: string, tier: Tier) => {
    setSubs((cur) =>
      cur.map((s) =>
        s.bankId === bankId ? { ...s, tiers: { ...s.tiers, [tier]: !s.tiers[tier] } } : s,
      ),
    );
  };
  const toggleSection = (bankId: string, sec: string) => {
    setSubs((cur) =>
      cur.map((s) =>
        s.bankId === bankId
          ? { ...s, sections: { ...s.sections, [sec]: !s.sections[sec] } }
          : s,
      ),
    );
  };
  const remove = (bankId: string) => {
    setSubs((cur) => cur.filter((s) => s.bankId !== bankId));
    toast.success("Removed from watchlist");
  };
  const add = (bankId: string) => {
    setSubs((cur) => [...cur, defaultSub(bankId)]);
    setPickerOpen(false);
    setPickerQuery("");
    toast.success("Added to watchlist");
  };

  return (
    <AppShell>
      <div className="flex items-end justify-between gap-4 flex-wrap mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Personalisation
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">My Subscriptions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Configure per-account tier delivery, preferred data provider, and section filters.
          </p>
        </div>
        <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
          <DialogTrigger asChild>
            <button className="inline-flex items-center gap-2 rounded-md bg-[var(--ey-charcoal)] px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow hover:bg-[var(--ey-charcoal-2)]">
              <Plus className="h-4 w-4" />
              Add to watchlist
            </button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add bank to watchlist</DialogTitle>
            </DialogHeader>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                autoFocus
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder="Search covered banks…"
                className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ey-yellow)]"
              />
            </div>
            <ul className="mt-3 divide-y rounded-md border max-h-80 overflow-auto">
              {availableToAdd.length === 0 && (
                <li className="p-4 text-sm text-muted-foreground text-center">
                  No banks available
                </li>
              )}
              {availableToAdd.map((b) => (
                <li key={b.id}>
                  <button
                    onClick={() => add(b.id)}
                    className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-muted"
                  >
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded font-bold text-white text-xs"
                      style={{ backgroundColor: b.color }}
                    >
                      {b.ticker}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{b.name}</p>
                      <p className="text-xs text-muted-foreground">{b.sector}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </DialogContent>
        </Dialog>
      </div>

      <div className="overflow-hidden rounded-lg border bg-card shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <Th>Account</Th>
              <Th>Tiers</Th>
              <Th>Data Provider</Th>
              <Th>Sections</Th>
              <Th>Delivery</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {subs.map((s) => {
              const bank = BANKS.find((b) => b.id === s.bankId)!;
              return (
                <tr key={s.bankId} className="border-b last:border-0 align-top">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-9 w-9 items-center justify-center rounded font-bold text-white text-xs"
                        style={{ backgroundColor: bank.color }}
                      >
                        {bank.ticker}
                      </div>
                      <div>
                        <p className="font-semibold">{bank.name}</p>
                        <p className="text-xs text-muted-foreground">{bank.sector}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-col gap-1.5">
                      {(["flash", "summary", "final"] as Tier[]).map((t) => (
                        <label
                          key={t}
                          className="flex items-center gap-2 text-xs cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={s.tiers[t]}
                            onChange={() => toggleTier(s.bankId, t)}
                            className="h-3.5 w-3.5 accent-[var(--ey-charcoal)]"
                          />
                          <span className="capitalize">{t}</span>
                        </label>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="inline-flex rounded-md border p-0.5">
                      {(["LSEG", "S&P Capital IQ"] as Provider[]).map((p) => (
                        <button
                          key={p}
                          onClick={() => update(s.bankId, { provider: p })}
                          className={
                            "px-2.5 py-1 text-[11px] font-medium rounded-[4px] transition-colors " +
                            (s.provider === p
                              ? "bg-[var(--ey-charcoal)] text-primary-foreground"
                              : "text-muted-foreground hover:text-foreground")
                          }
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="grid grid-cols-1 gap-1">
                      {SECTIONS.map((sec) => (
                        <label
                          key={sec.id}
                          className="flex items-center gap-2 text-xs cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={s.sections[sec.id]}
                            onChange={() => toggleSection(s.bankId, sec.id)}
                            className="h-3.5 w-3.5 accent-[var(--ey-charcoal)]"
                          />
                          <span>{sec.label}</span>
                        </label>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="inline-flex flex-col rounded-md border p-0.5">
                      <button
                        onClick={() => update(s.bankId, { emailAlerts: false })}
                        className={
                          "flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium rounded-[4px] " +
                          (!s.emailAlerts
                            ? "bg-[var(--ey-charcoal)] text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground")
                        }
                      >
                        <Monitor className="h-3 w-3" />
                        Dashboard
                      </button>
                      <button
                        onClick={() => update(s.bankId, { emailAlerts: true })}
                        className={
                          "flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium rounded-[4px] " +
                          (s.emailAlerts
                            ? "bg-[var(--ey-charcoal)] text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground")
                        }
                      >
                        <Mail className="h-3 w-3" />
                        + Email
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button
                      onClick={() => remove(s.bankId)}
                      className="inline-flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      title="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
            {subs.length === 0 && (
              <tr>
                <td colSpan={6} className="p-12 text-center text-sm text-muted-foreground">
                  No subscriptions yet — add a bank to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}

function Th({ children }: { children?: React.ReactNode }) {
  return (
    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
      {children}
    </th>
  );
}
