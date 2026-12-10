import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { ClauseTag } from '@/components/ui/Pills';
import { cx } from '@/lib/ui';

/** Two-tone section heading: a statement in ink, then the explanation in grey. */
export function SectionHeading({ id, title, sub }: { id: string; title: string; sub: string }) {
  return (
    <h2 id={id} className="max-w-[24ch] text-h2 text-balance">
      {title} <span className="text-ink-2">{sub}</span>
    </h2>
  );
}

/** One large hairline panel split into equal cells. */
export function FeaturePanel({ cols, children }: { cols: 2 | 3; children: React.ReactNode }) {
  return (
    <ul
      className={cx(
        'grid divide-y divide-rule overflow-hidden rounded-xl border border-rule md:divide-y-0 md:divide-x',
        cols === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2',
      )}
    >
      {children}
    </ul>
  );
}

/** A product fragment on top, a bold-lead caption and a round arrow link at the bottom. The whole cell is the link. */
export function FeatureCell({ title, body, href, children }: { title: string; body: string; href: string; children: React.ReactNode }) {
  return (
    <li className="group relative flex min-h-[400px] flex-col justify-between gap-8 p-6 transition-colors duration-150 ease-quiet hover:bg-white/[0.015] md:p-8">
      <div aria-hidden="true" className="fade-visual pointer-events-none select-none">
        {children}
      </div>
      <div className="flex items-end justify-between gap-6">
        <p className="max-w-[46ch] text-[1.0625rem] leading-relaxed text-ink-2 text-pretty">
          <span className="font-[590] text-ink">{title}.</span> {body}
        </p>
        <Link
          href={href}
          aria-label={`${title}: open`}
          className="grid size-10 shrink-0 place-items-center rounded-full border border-rule-strong text-ink transition-colors duration-150 ease-quiet after:absolute after:inset-0 group-hover:bg-surface-2"
        >
          <Icon name="arrow-right" className="size-4" />
        </Link>
      </div>
    </li>
  );
}

/** Pipeline as a row of steps joined by arrows. */
export function FlowSteps({ steps }: { steps: { n: string; label: string; note: string }[] }) {
  return (
    <ol className="grid gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-stretch lg:gap-0">
      {steps.map((s, i) => (
        <li key={s.n} className="contents">
          {i > 0 && (
            <span aria-hidden="true" className="hidden items-center px-3 text-ink-3 lg:flex">
              <span className="h-px w-6 bg-rule-strong" />
              <Icon name="arrow-right" className="-ml-1 size-3.5" />
            </span>
          )}
          <div className="flex flex-col gap-2 rounded-xl border border-rule bg-surface px-5 py-4">
            <span className="flex items-baseline gap-3">
              <span className="font-mono text-mono-sm text-ink-3">{s.n}</span>
              <span className="font-[590]">{s.label}</span>
            </span>
            <span className="text-small text-ink-2">{s.note}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Light quote cards against the dark page. They quote the policy itself, never invented customers. */
export function ClauseQuotes({ quotes }: { quotes: { code: string; title: string; text: string; tone: 'white' | 'blue' }[] }) {
  return (
    <div className="grid gap-2 md:grid-cols-[1fr_1.6fr]">
      {quotes.map((q) => (
        <figure
          key={q.code}
          className={cx(
            'flex min-h-[360px] flex-col justify-between gap-10 rounded-xl p-8 text-[#08090a]',
            q.tone === 'white' ? 'bg-white' : 'bg-[#e6edf8]',
          )}
        >
          <blockquote className="max-w-[24ch] text-[clamp(1.5rem,1.2vw+1.1rem,2rem)] leading-[1.2] font-[510] tracking-[-0.02em] text-pretty">
            <p>&ldquo;{q.text}&rdquo;</p>
          </blockquote>
          <figcaption className="flex items-center gap-4 text-small">
            <span className="[&_a]:border-[#08090a]/30 [&_a]:text-[#08090a]">
              <ClauseTag code={q.code} />
            </span>
            <span className="border-l border-[#08090a]/15 pl-4">
              <span className="block font-[590]">{q.title}</span>
              <span className="block text-[#4a4f57]">Synthetic auto policy</span>
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
