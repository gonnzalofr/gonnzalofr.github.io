// The head of a page without an opening act: kicker, the one h1, the deck.
import type { ReactNode } from 'react';
import { Page } from './Page.tsx';
import { Deck, Kicker } from '../text/Voice.tsx';

export function PageHeader({ kicker, title, deck }: { kicker: ReactNode; title: ReactNode; deck: ReactNode }) {
  return (
    <Page as="header" hook="cover">
      <div className="col-full">
        <Kicker>{kicker}</Kicker>
        <h1>{title}</h1>
        <Deck>{deck}</Deck>
      </div>
    </Page>
  );
}
