// Home, the first act: two lines, one sentence and two ways in, beside the board taken apart. Most of it is left empty.
import type { ReactNode } from 'react';
import { Opening } from '../layout/Opening.tsx';
import { Page } from '../layout/Page.tsx';
import { Deck, Kicker } from '../text/Voice.tsx';
import { Actions } from '../text/Button.tsx';

export function Hero({ kicker, title, deck, actions, art }: {
  kicker: ReactNode;
  /** The headline, one entry per line. */
  title: [string, string];
  deck: ReactNode;
  actions: ReactNode;
  art: ReactNode;
}) {
  return (
    <Opening size="home">
      <Page as="div" hook="hero">
        <div className="hero__text">
          <Kicker>{kicker}</Kicker>
          <h1>{title[0]}<br />{title[1]}</h1>
          <Deck>{deck}</Deck>
          <Actions>{actions}</Actions>
        </div>
        <div className="hero__art">{art}</div>
      </Page>
    </Opening>
  );
}

/** A few lines about how the work is done, large, before the work itself. `quiet` goes on in the dim ink. */
export function Statement({ kicker, quiet, children }: { kicker: ReactNode; quiet: ReactNode; children: ReactNode }) {
  return (
    <Page hook="statement">
      <div className="col-rail"><Kicker>{kicker}</Kicker></div>
      <p className="statement__text col-main">{children} <span>{quiet}</span></p>
    </Page>
  );
}
