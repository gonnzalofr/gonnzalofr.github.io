// The quiet voice around the display titles: kicker above a title, deck below it, prose paragraphs,
// pull quotes, and margin notes.
import type { ReactNode } from 'react';
import { col, type Span } from '../layout/Col.tsx';
import { cx } from '../site.tsx';

export function Kicker({ span = 'head', children }: { span?: Span; children: ReactNode }) {
  return <p className={`kicker ${col(span)}`}>{children}</p>;
}

export function Deck({ children }: { children: ReactNode }) {
  return <p className="deck col-prose">{children}</p>;
}

/** A section heading inside a case study's prose block, with the id the page's anchors use. */
export function H2({ id, children }: { id: string; children: ReactNode }) {
  return <h2 className="col-head" id={id}>{children}</h2>;
}

/** A paragraph in the prose column. Set `depth="full"` to hide it when the reader chooses Short mode. */
export function Prose({ depth, children }: { depth?: 'full'; children: ReactNode }) {
  return <p className={cx('col-prose', depth === 'full' && 'depth-full')}>{children}</p>;
}

/** A pull quote: a kicker word (constraint, verification) and one sentence, beside the prose. */
export function PullQuote({ kicker, children }: { kicker: string; children: ReactNode }) {
  return (
    <aside className="pull">
      <p className="pull__kicker">{kicker}</p>
      <p>{children}</p>
    </aside>
  );
}

/** A note in the margin column, beside the paragraph that follows it. */
export function MarginNote({ children }: { children: ReactNode }) {
  return <aside className="note col-margin">{children}</aside>;
}
