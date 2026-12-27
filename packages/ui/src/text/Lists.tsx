// The site's lists and labeled rows. Each takes its items as data; the markup and the placement are fixed here.
import type { ReactNode } from 'react';
import { col, type Span } from '../layout/Col.tsx';

export interface Labeled { label: ReactNode; value: ReactNode }

const pairs = (items: Labeled[]) => items.map((f, i) => <div key={i}><dt>{f.label}</dt><dd>{f.value}</dd></div>);

/** The four cells under a title: label over value, two by two (a case study, the CV). */
export function MetaCells({ items }: { items: Labeled[] }) {
  return <dl className="meta">{pairs(items)}</dl>;
}

/** Facts as a ledger: label beside value, a hairline between rows. */
export function Facts({ items, span }: { items: Labeled[]; span?: Span }) {
  return <dl className={span ? `facts ${col(span)}` : 'facts'}>{pairs(items)}</dl>;
}

export type CheckState = 'done' | 'in progress' | 'not built' | 'not finished';
/** What is done and what is not: the thing, then its state in words, with a drawn box (ticked when done). */
export function Checklist({ items }: { items: { state: CheckState; text: ReactNode }[] }) {
  return (
    <ul className="check col-prose">
      {items.map((it, i) => (
        <li key={i}>
          <span>{it.text}</span>
          <span className={it.state === 'in progress' ? 'check__state is-open' : 'check__state'}>
            <svg className="chk" viewBox="0 0 10 10" aria-hidden="true">
              <rect x=".5" y=".5" width="9" height="9" />
              {it.state === 'done' && <path d="M2 5 L4.5 7.5 L8 3" />}
            </svg>
            {it.state}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Entries as a kicker, a title and a paragraph (the log index, the smaller builds). */
export function EntryList({ span = 'prose', heading: H = 'h2', items }: {
  span?: Span;
  heading?: 'h2' | 'h3';
  items: { id: string; kicker: ReactNode; title: ReactNode; body: ReactNode }[];
}) {
  return (
    <ul className={`nlist ${col(span)}`}>
      {items.map((e) => (
        <li id={e.id} key={e.id}>
          <p className="kicker">{e.kicker}</p>
          <H className="nlist__title">{e.title}</H>
          <p>{e.body}</p>
        </li>
      ))}
    </ul>
  );
}

/** Places to go, each with a quiet note (the 404). */
export function LinkList({ items }: { items: { href: string; label: ReactNode; note: ReactNode }[] }) {
  return (
    <ul className="more col-main">
      {items.map((it, i) => <li key={i}><a href={it.href}>{it.label}</a> <span>{it.note}</span></li>)}
    </ul>
  );
}
