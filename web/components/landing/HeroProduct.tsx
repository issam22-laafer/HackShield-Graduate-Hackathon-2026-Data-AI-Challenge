// The hero shows the product itself: the claim workspace with CLM-SYN-001 open and its estimate evidence floating on top.
// Static so the home page renders without the engine; values are the engine's live output. Update if the rules change.
import { Icon } from '@/components/ui/Icon';
import { Kbd } from '@/components/ui/Kbd';
import { DecisionPill, RoutePill } from '@/components/ui/Pills';
import { cx } from '@/lib/ui';
import { DOT, QUEUE } from './Fragments';

const NAV = ['Claims queue', 'How it decides', 'Policy', 'Results'];
const CITES = ['ev-incident', 'ev-estimate', 'ev-policy', 'ev-clause-c01', 'ev-clause-c05'];

export function HeroProduct() {
  return (
    <figure
      aria-label="The VeriClaim workspace with claim CLM-SYN-001 open: covered, automatic, payout 1,550 euros, with its repair estimate evidence"
      className="fade-bottom relative"
    >
      <div className="grid min-h-[560px] overflow-hidden rounded-xl border border-rule-strong bg-[#0c0d0f] shadow-[0_32px_96px_-32px_rgb(0_0_0/0.9)] md:grid-cols-[232px_1fr]">
        {/* sidebar */}
        <div aria-hidden="true" className="hidden flex-col gap-6 border-r border-rule p-3 md:flex">
          <div className="px-2 pt-1 font-logo text-[0.875rem] font-semibold tracking-[-0.04em]">VeriClaim</div>
          <ul className="flex flex-col gap-0.5 text-small">
            {NAV.map((n, i) => (
              <li key={n} className={cx('rounded-md px-2 py-1.5', i === 0 ? 'bg-surface-3 text-ink' : 'text-ink-2')}>{n}</li>
            ))}
          </ul>
          <div className="flex flex-col gap-1">
            <span className="px-2 text-[12px] text-ink-3">Queue</span>
            {QUEUE.map((c, i) => (
              <span key={c.id} className={cx('flex items-center gap-2 rounded-md px-2 py-1.5 text-small', i === 0 ? 'text-ink' : 'text-ink-2')}>
                <span className={cx('size-1.5 shrink-0 rounded-full', DOT[c.route])} />
                <span className="truncate">{c.title}</span>
              </span>
            ))}
          </div>
        </div>

        {/* claim */}
        <div className="flex min-w-0 flex-col">
          <div className="flex h-12 items-center gap-2 border-b border-rule px-5 text-small">
            <span className="text-ink-3">Claims queue</span>
            <Icon name="alt-arrow-right" className="size-3.5 text-ink-3" />
            <span className="font-mono text-mono-sm">CLM-SYN-001</span>
            <span className="ml-auto hidden items-center gap-1.5 text-ink-3 sm:flex">
              <Kbd>←</Kbd>
              <Kbd>→</Kbd>
            </span>
          </div>
          <div className="flex flex-col gap-6 p-6 md:p-10">
            <div className="flex flex-col gap-3">
              <p className="text-[1.75rem] leading-tight font-[590] tracking-[-0.02em]">Parking collision</p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <DecisionPill decision="covered" />
                <RoutePill route="automatic" />
                <span className="font-mono text-small text-auto">€1,550</span>
                <span className="font-mono text-mono-sm text-ink-3">fraud 0.00</span>
              </div>
            </div>
            <div className="flex max-w-xl flex-col gap-2">
              <span className="text-small text-ink-3">Why</span>
              <p className="text-ink-2">The eligible estimate of €1,850.00 is reduced by a €300.00 deductible.</p>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-small text-ink-3">Decision cites</span>
              <div className="flex flex-wrap gap-1.5">
                {CITES.map((id) => (
                  <span key={id} className="rounded-sm border border-rule-strong px-1.5 py-0.5 font-mono text-[11px] text-ink-2">{id}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* floating evidence panel, like a detail opened on top of the workspace */}
      <div className="absolute right-4 bottom-20 hidden w-[380px] rounded-xl border border-rule-strong bg-[#141518] shadow-[0_24px_64px_-12px_rgb(0_0_0/0.9)] lg:block">
        <div className="flex items-center gap-2 border-b border-rule px-4 py-3 text-small">
          <span className="font-mono text-mono-sm">ev-estimate</span>
          <span className="inline-flex items-center gap-1.5 text-ink-2"><span className="size-1.5 rounded-full bg-accent" />Decision</span>
          <Icon name="document-text" className="ml-auto size-4 text-ink-3" />
        </div>
        <div className="flex flex-col gap-2 p-4">
          <p className="font-[590]">Repair estimate</p>
          <p className="font-mono text-mono-sm font-normal text-ink-3">repair-estimate.txt</p>
          <p className="border-l-2 border-rule-strong pl-3 text-small whitespace-pre-line text-ink-2">{'Montant total TTC: 1850 EUR\nDate du devis: 2026-11-18'}</p>
        </div>
      </div>
    </figure>
  );
}
