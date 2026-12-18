import { createFileRoute, Link } from "@tanstack/react-router";
import { Repeat2 } from "lucide-react";
import { toast } from "sonner";

import { accountTitle } from "@/components/dashboard/parts";
import { EmptyState, Note, PageHeader, Panel, Pill } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { tradesForAccount } from "@/data/trades";
import { fmtDateTime, sizeLabel } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { copiedLots } from "@/lib/tools";
import { useAppState, useMyAccounts } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";

export const Route = createFileRoute("/dashboard/copier")({
  head: () => pageHead("Trade Copier", "Copy trades from one of your accounts to your other accounts, scaled to each account's size."),
  component: Copier,
});

const multipliers = [0.25, 0.5, 1, 1.5, 2];

function Copier() {
  const { config } = useAppState();
  const { data, patch } = useTrader();
  const accounts = useMyAccounts().filter((a) => a.status === "active" || a.status === "funded");
  const copier = data.copier;
  const master = accounts.find((a) => a.id === copier.masterId) ?? null;
  const followers = accounts.filter((a) => a.id !== master?.id);
  const on = followers.filter((a) => copier.followers[a.id] !== undefined);
  const set = (next: Partial<typeof copier>) => patch({ copier: { ...copier, ...next } });

  if (accounts.length < 2) {
    return (
      <>
        <PageHeader title="Trade Copier" description="Copy trades from one of your accounts to your other accounts." />
        <Panel>
          <EmptyState icon={Repeat2} title="You need two trading accounts" description="The copier works between your own active or funded accounts. Add another account to use it." action={<Button asChild variant="cta"><Link to="/checkout">New Challenge</Link></Button>} />
        </Panel>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Trade Copier" description="Pick the account you trade on. Every order on it is repeated on the accounts you switch on, scaled to their size." />

      <Panel
        title="Copier"
        action={
          <label className="flex items-center gap-3 text-sm font-medium">
            {copier.enabled ? <Pill tone="green">Running</Pill> : <Pill>Stopped</Pill>}
            <Switch
              aria-label="Run the copier"
              checked={copier.enabled}
              disabled={!master || on.length === 0}
              onCheckedChange={(v) => {
                set({ enabled: v });
                toast.success(v ? `Copier running: ${master?.number} to ${on.length} account${on.length === 1 ? "" : "s"}` : "Copier stopped");
              }}
            />
          </label>
        }
      >
        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div>
            <p className="text-sm font-medium">Main account</p>
            <p className="mb-2 text-xs text-muted-foreground">The account you place orders on.</p>
            <Select
              value={master?.id ?? ""}
              onValueChange={(id) => {
                const rest = { ...copier.followers };
                delete rest[id];
                set({ masterId: id, followers: rest, enabled: copier.enabled && Object.keys(rest).length > 0 });
              }}
            >
              <SelectTrigger aria-label="Main account"><SelectValue placeholder="Choose an account" /></SelectTrigger>
              <SelectContent>
                {accounts.map((a) => (
                  <SelectItem key={a.id} value={a.id}>{a.number} · {accountTitle(config, a)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <p className="text-sm font-medium">Copy to</p>
            <p className="mb-2 text-xs text-muted-foreground">{master ? "Switch on the accounts that should follow and set how much of the size to copy." : "Choose a main account first."}</p>
            <ul className="divide-y divide-border/60 rounded-lg border border-border">
              {followers.map((a) => {
                const m = copier.followers[a.id];
                const active = m !== undefined;
                return (
                  <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3 sm:flex">
                    <div className="min-w-0 sm:flex-1">
                      <p className="font-medium">{a.number}</p>
                      <p className="truncate text-xs text-muted-foreground">{accountTitle(config, a)}</p>
                    </div>
                    <Switch
                      aria-label={`Copy to ${a.number}`}
                      checked={active}
                      disabled={!master}
                      onCheckedChange={(v) => {
                        const next = { ...copier.followers };
                        if (v) next[a.id] = 1;
                        else delete next[a.id];
                        set({ followers: next, enabled: copier.enabled && Object.keys(next).length > 0 });
                      }}
                    />
                    <div className="col-span-2 sm:w-36">
                      <Select value={String(m ?? 1)} disabled={!active} onValueChange={(v) => set({ followers: { ...copier.followers, [a.id]: Number(v) } })}>
                        <SelectTrigger aria-label={`Size multiplier for ${a.number}`}><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {multipliers.map((x) => (
                            <SelectItem key={x} value={String(x)}>{x}x size</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Panel>

      {master && on.length > 0 && (
        <Panel className="mt-6" title="What gets copied" description={`The last trades on ${master.number} and the size each following account takes`} bodyClassName="overflow-x-auto p-0">
          <table className="w-full min-w-[560px] text-sm">
            <caption className="sr-only">Copied lot sizes</caption>
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th scope="col" className="px-5 py-3 font-medium">Trade on {master.number}</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">{sizeLabel(master.size)} main</th>
                {on.map((a) => (
                  <th key={a.id} scope="col" className="px-5 py-3 text-right font-medium">{a.number} · {copier.followers[a.id]}x</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tradesForAccount(master).slice(0, 5).map((t) => (
                <tr key={t.id} className="border-b border-border/60 last:border-0">
                  <th scope="row" className="px-5 py-3 text-left font-normal">
                    <span className="font-medium">{t.symbol}</span> <span className={t.direction === "buy" ? "uppercase text-success" : "uppercase text-danger"}>{t.direction}</span>
                    <span className="block text-xs text-muted-foreground">{fmtDateTime(t.closedAt)}</span>
                  </th>
                  <td className="tabular px-5 py-3 text-right">{t.volume.toFixed(2)} lots</td>
                  {on.map((a) => (
                    <td key={a.id} className="tabular px-5 py-3 text-right font-semibold">{copiedLots(t.volume, master.size, a.size, copier.followers[a.id] ?? 1).toFixed(2)} lots</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}
      <Note className="mt-6">Copying is only between your own accounts. Each account still has its own drawdown limits, so a copied loss counts on every account that took it. Stop loss and take profit are copied with the order.</Note>
    </>
  );
}
