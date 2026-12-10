import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Terminal } from '@/components/ui/Terminal';
import { HeroProduct } from '@/components/landing/HeroProduct';
import { ClauseQuotes, FeatureCell, FeaturePanel, FlowSteps, SectionHeading } from '@/components/landing/Blocks';
import { ClauseFragment, EvidenceFragment, QueueFragment, RoutesFragment, SignalsFragment } from '@/components/landing/Fragments';
import { arrowNudge, button, cx } from '@/lib/ui';

// Figures from results/evaluation.json (see /results).
const FACTS = [
  { value: '4/4', label: 'regression decisions correct' },
  { value: '5/5', label: 'edge cases handled' },
  { value: '1.8 ms', label: 'mean analysis time' },
  { value: '0', label: 'uncited decisions' },
];

const STEPS = [
  { n: '1.0', label: 'Claim file', note: 'Form, repair estimate, policy, clauses' },
  { n: '2.0', label: 'Extract', note: 'Numbered evidence, checked by the schema' },
  { n: '3.0', label: 'Decide', note: 'Eight rules, first match wins' },
  { n: '4.0', label: 'Route', note: 'Automatic, human review or fraud review' },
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
      {/* hero: headline and actions, then the product itself */}
      <section aria-labelledby="hero-title" className="hero-stage -mt-[4.25rem] overflow-x-clip">
        <div className="wrap flex flex-col items-center pt-36 text-center md:pt-44">
          <Link
            href="/results"
            className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-rule-strong bg-paper/60 py-1 pr-4 pl-1.5 text-small text-ink-2 backdrop-blur-sm transition-colors duration-150 ease-quiet hover:text-ink fade-up"
          >
            <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[12px] font-[590] text-ink">Synthetic</span>
            FastAPI + LangGraph engine
            <Icon name="arrow-right" className={cx('size-3.5', arrowNudge)} />
          </Link>
          <h1
            id="hero-title"
            className="mt-8 max-w-[17ch] text-[clamp(2.75rem,5.2vw+1rem,5.25rem)] leading-[1.02] font-[590] tracking-[-0.035em] text-balance fade-up"
          >
            Auto claim triage that cites every decision
          </h1>
          <p className="mt-6 max-w-[52ch] text-[1.125rem] leading-relaxed text-ink-2 text-pretty fade-up">
            VeriClaim pays, excludes or routes each claim to a reviewer. Every reason links to the line it came from.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3 fade-up">
            <Link href="/claims" className={button('primary')}>
              Open the claims queue
            </Link>
            <Link href="/how-it-works" className={button('secondary')}>
              See how it decides
            </Link>
          </div>
        </div>
        <div className="wrap mt-16 md:mt-24">
          <div className="tilt-in">
            <div className="horizon rounded-xl">
              <HeroProduct />
            </div>
          </div>
        </div>
      </section>

      {/* measured facts, where a logo wall would usually go */}
      <section aria-label="Measured" className="wrap py-16 md:py-20">
        <p className="font-mono text-mono-sm font-normal text-ink-3">Measured on the bundled synthetic claims</p>
        <dl className="mt-8 grid grid-cols-2 gap-y-8 md:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.label} className="flex flex-col-reverse justify-end gap-1">
              <dt className="text-small text-ink-3">{f.label}</dt>
              <dd className="text-[1.75rem] font-[590] tracking-[-0.02em]">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* how a decision is built */}
      <section aria-labelledby="trace-title" className="border-t border-rule">
        <div className="wrap flex flex-col gap-12 py-24 md:py-32">
          <SectionHeading id="trace-title" title="Every decision traces back." sub="From the documents to evidence to a route." />
          <FlowSteps steps={STEPS} />
          <FeaturePanel cols={3}>
            <FeatureCell title="Evidence" body="Each fact gets an ID, a source file and an excerpt before anything is decided." href="/claims/CLM-SYN-001#ev-estimate">
              <EvidenceFragment />
            </FeatureCell>
            <FeatureCell title="Policy" body="Five clauses read from the policy document, each one citable." href="/policy">
              <ClauseFragment />
            </FeatureCell>
            <FeatureCell title="Routes" body="Rules settle what they can and send the rest to a person, with the reason attached." href="/how-it-works">
              <RoutesFragment />
            </FeatureCell>
          </FeaturePanel>
        </div>
      </section>

      {/* the working surfaces */}
      <section aria-labelledby="review-title" className="border-t border-rule">
        <div className="wrap flex flex-col gap-12 py-24 md:py-32">
          <SectionHeading id="review-title" title="Built for the reviewer." sub="Open a claim and check it in seconds." />
          <FeaturePanel cols={2}>
            <FeatureCell title="Claims queue" body="Every bundled claim with its decision, route, payout and fraud indicator, analysed live." href="/claims">
              <QueueFragment />
            </FeatureCell>
            <FeatureCell title="Fraud review" body="Contradictions between documents become signals, each pointing to the evidence behind it." href="/claims/CLM-SYN-003">
              <SignalsFragment />
            </FeatureCell>
          </FeaturePanel>
        </div>
      </section>

      {/* the policy speaks for itself */}
      <section aria-label="Policy clauses" className="wrap pb-24 md:pb-32">
        <ClauseQuotes
          quotes={[
            { code: 'C-03', title: 'Evidence requirement', text: 'Missing evidence does not prove fraud; it requires human review.', tone: 'white' },
            { code: 'C-04', title: 'Fraud review', text: 'A fraud signal is not, by itself, proof of fraud.', tone: 'blue' },
          ]}
        />
      </section>

      {/* close */}
      <section aria-labelledby="run-title" className="border-t border-rule">
        <div className="wrap grid items-center gap-12 py-24 md:py-32 lg:grid-cols-2">
          <div className="flex flex-col gap-8">
            <SectionHeading id="run-title" title="Run it on your machine." sub="One engine, one interface, five claims." />
            <div className="flex flex-wrap gap-3">
              <Link href="/claims" className={button('primary')}>
                Open the claims queue
              </Link>
              <Link href="/results" className={button('secondary')}>
                See the results
              </Link>
            </div>
          </div>
          <div className="min-w-0">
            <Terminal commands={COMMANDS} />
          </div>
        </div>
      </section>
    </>
  );
}
