import { ClauseTag } from '@/components/ui/Pills';

export function Statement() {
  return (
    <section aria-label="Clause C-04 on fraud signals" className="flex min-h-[80svh] items-center py-16 md:py-24">
      <figure className="wrap flex flex-col items-center gap-6 text-center">
        <ClauseTag code="C-04" />
        <blockquote className="max-w-[18ch] text-statement">
          <span aria-hidden="true" className="block h-[0.6em] text-[2em] leading-none text-rule-strong">&ldquo;</span>
          <p>A fraud signal is not, by itself, proof of fraud.</p>
        </blockquote>
        <figcaption className="max-w-[48ch] text-small text-ink-2">
          Clause C-04, synthetic auto policy. Each signal adds 0.5 to the indicator and sends the file to a person.
        </figcaption>
      </figure>
    </section>
  );
}
