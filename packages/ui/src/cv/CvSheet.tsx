// The CV: one sheet in two columns, on screen and on paper. A compact first act carries the name and the ways to get in
// touch; on A4 (global/print.css) the same markup fits one page.
import type { ReactNode } from 'react';
import { Opening } from '../layout/Opening.tsx';
import { Page } from '../layout/Page.tsx';
import { Actions } from '../text/Button.tsx';
import { MetaCells, type Labeled } from '../text/Lists.tsx';
import { Deck, Kicker } from '../text/Voice.tsx';

export function CvHead({ kicker, name, deck, cells, actions }: {
  kicker: ReactNode;
  name: ReactNode;
  deck: ReactNode;
  cells: Labeled[];
  actions: ReactNode;
}) {
  return (
    <Opening size="cv">
      <Page as="div" hook="cv-head">
        <div className="cv-head__name">
          <Kicker>{kicker}</Kicker>
          <h1>{name}</h1>
          <Deck>{deck}</Deck>
        </div>
        <div className="cv-head__reach">
          <MetaCells items={cells} />
          <Actions>{actions}</Actions>
        </div>
      </Page>
    </Opening>
  );
}

/** The two columns: what has been done, and what is known. */
export function CvSheet({ main, side }: { main: ReactNode; side: ReactNode }) {
  return <Page as="div" hook="cv"><div className="cv__main">{main}</div><div className="cv__side">{side}</div></Page>;
}

/** One part of the CV: its heading over a rule, with a reading at the end of the line. */
export function CvBlock({ id, title, reading, children }: { id: string; title: string; reading: ReactNode; children: ReactNode }) {
  return (
    <section className="cv__block" id={id} aria-labelledby={`${id}-h`}>
      <div className="cv__title"><h2 id={`${id}-h`}>{title}</h2><span>{reading}</span></div>
      {children}
    </section>
  );
}

/** Dated entries: a date beside a role and a line about it, or over them in the narrow column. */
export function CvEntries({ entries }: { entries: { date: ReactNode; role: ReactNode; text: ReactNode }[] }) {
  return entries.map((e, i) => (
    <div className="cv__entry" key={i}>
      <p className="cv__date">{e.date}</p>
      <h3>{e.role}</h3>
      <p>{e.text}</p>
    </div>
  ));
}

/** A label over its text, one row each, with an optional closing line. */
export function CvRows({ rows }: { rows: { label: ReactNode; text: ReactNode }[] }) {
  return <dl className="cv__rows">{rows.map((r, i) => <div className="cv__entry" key={i}><dt>{r.label}</dt><dd>{r.text}</dd></div>)}</dl>;
}
