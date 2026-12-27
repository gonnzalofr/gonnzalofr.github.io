// The quiet voice around the big names: the kicker above a title, the deck below it, the paragraphs, and the one sentence
// pulled out of them. None of them takes a size.
import type { ReactNode } from 'react';

export function Kicker({ children }: { children: ReactNode }) {
  return <p className="kicker">{children}</p>;
}

export function Deck({ children }: { children: ReactNode }) {
  return <p className="deck">{children}</p>;
}

/** A paragraph in a section's reading column. */
export function Prose({ children }: { children: ReactNode }) {
  return <p className="col-prose">{children}</p>;
}

/** A pull quote: a kicker word (constraint, verification) and one sentence. */
export function PullQuote({ kicker, children }: { kicker: string; children: ReactNode }) {
  return (
    <aside className="pull col-prose">
      <Kicker>{kicker}</Kicker>
      <p>{children}</p>
    </aside>
  );
}
