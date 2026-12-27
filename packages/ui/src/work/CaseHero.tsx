// A case study's first act, on obsidian: what it is (kicker, name, deck, the four cells, the reading-depth switch) beside
// one piece of its evidence, and its instrument across the page under both.
import type { ReactNode } from 'react';
import { Opening } from '../layout/Opening.tsx';
import { Page } from '../layout/Page.tsx';
import { MetaCells, type Labeled } from '../text/Lists.tsx';
import { Deck, Kicker } from '../text/Voice.tsx';
import { DepthNote, ReadingDepth } from './ReadingDepth.tsx';

export function CaseHero({ kicker, name, deck, cells, art, lab, labId }: {
  kicker: ReactNode;
  name: string;
  deck: ReactNode;
  cells: Labeled[];
  art: ReactNode;
  /** The instrument, as wide as the page. */
  lab?: ReactNode;
  labId?: string;
}) {
  return (
    <>
      <Opening size="case">
        <Page as="div" hook="case">
          <div className="case__text">
            <Kicker>{kicker}</Kicker>
            <h1>{name}</h1>
            <Deck>{deck}</Deck>
            <MetaCells items={cells} />
            <ReadingDepth />
          </div>
          <div className="case__art">{art}</div>
          {lab && <div className="case__lab col-full" id={labId}>{lab}</div>}
        </Page>
      </Opening>
      <DepthNote>This is the short reading: every section, with its main point.</DepthNote>
    </>
  );
}
