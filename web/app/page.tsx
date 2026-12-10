import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Eyebrow } from '@/components/ui/Pills';
import { Terminal } from '@/components/ui/Terminal';
import { ProductFrame } from '@/components/sections/ProductFrame';
import { RouteLanes } from '@/components/sections/RouteLanes';
import { Statement } from '@/components/sections/Statement';
import { arrowNudge, button, cx } from '@/lib/ui';

const FACTS = [
  { value: '4/4', label: 'regression decisions correct' },
  { value: '1.8 ms', label: 'mean analysis time' },
  { value: '0', label: 'uncited decisions' },
];

const PAGES = [
  { href: '/claims', n: '01', title: 'Claims queue', body: 'Every bundled claim with its decision, route, payout and fraud indicator.' },
  { href: '/how-it-works', n: '02', title: 'How it decides', body: 'From documents to evidence to a route, and the eight checks in the order they run.' },
  { href: '/policy', n: '03', title: 'Policy', body: 'The five clauses the engine reads, and the claims that cite each one.' },
  { href: '/results', n: '04', title: 'Results', body: 'Regression checks, edge cases and timing, with what they do not show.' },
];

const COMMANDS = [
  { cmd: 'python -m pip install -r requirements.txt', label: 'Copy the install command' },
  { cmd: 'python -m uvicorn vericlaim.api:app --reload', label: 'Copy the engine command' },
  { cmd: 'cd web && npm install && npm run dev', label: 'Copy the interface command' },
  { cmd: 'ollama pull gemma4:e4b', label: 'Copy the vision model command' },
];

export default function Home() {
  return (
    <>
      <section aria-labelledby="hero-title" className="hero-light">
        <div className="wrap flex flex-col gap-6 pt-20 md:pt-28 fade-up">
          <Eyebrow>Synthetic auto claims · FastAPI + LangGraph</Eyebrow>
          <h1 id="hero-title" className="max-w-[16ch] text-display text-balance">Auto claim triage that cites every decision</h1>
          <p className="max-w-[60ch] text-lede text-ink-2 text-pretty">
            VeriClaim reads the claim form, the repair estimate and the policy, then pays, excludes or routes each claim to a
            reviewer. Every reason links to the line it came from.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/claims" className={button('primary')}>
              Open the claims queue <Icon name="arrow-right" className={cx('size-5', arrowNudge)} />
            </Link>
            <Link href="/how-it-works" className={button('secondary')}>
              See how it decides
            </Link>
          </div>
          <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-3">
            {FACTS.map((f) => (
              <div key={f.label} className="flex flex-row-reverse items-baseline justify-end gap-2">
                <dt className="text-small text-ink-3">{f.label}</dt>
                <dd className="font-mono font-medium text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="wrap mt-16 fade-up [animation-delay:80ms] md:mt-20">
          <ProductFrame />
        </div>
      </section>

      <section aria-labelledby="routes-title" className="wrap py-16 md:py-24">
        <h2 id="routes-title" className="text-h2">Three routes out of every claim file</h2>
        <p className="mt-3 mb-8 max-w-[68ch] text-ink-2">
          The arbiter reads only validated evidence. It settles what the rules can settle and hands the rest to a person, with the reason attached.
        </p>
        <RouteLanes />
      </section>

      <Statement />

      <section aria-labelledby="inside-title" className="dark-band py-16 md:py-24">
        <div className="wrap grid gap-8 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-4">
            <h2 id="inside-title" className="text-h2">Inside the prototype</h2>
            <p className="mt-3 text-on-dark-2">Each page reads from the running engine or from the repository files it uses.</p>
          </div>
          <ol className="border-t border-white/12 lg:col-span-8">
            {PAGES.map((p) => (
              <li key={p.href} className="border-b border-white/12">
                <Link href={p.href} className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 gap-y-1 py-6 text-on-dark-2 transition-colors duration-150 ease-quiet hover:text-white">
                  <span className="font-mono text-mono-sm">{p.n}</span>
                  <span className="text-h3 text-on-dark group-hover:text-white">{p.title}</span>
                  <Icon name="arrow-right" className="row-span-2 size-5 transition-transform duration-150 ease-quiet group-hover:translate-x-1" />
                  <span className="col-start-2 text-small">{p.body}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="run-title" className="wrap grid items-center gap-8 py-16 md:py-24 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <h2 id="run-title" className="text-h2">Run the whole demo on your own machine</h2>
          <p className="mt-3 max-w-[60ch] text-ink-2">
            Start the Python engine, then this interface. The photo check also needs Ollama with the gemma4:e4b model. Then open localhost:3000.
          </p>
        </div>
        <div className="min-w-0 lg:col-span-7">
          <Terminal commands={COMMANDS} />
        </div>
      </section>
    </>
  );
}
