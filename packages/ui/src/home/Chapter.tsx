// Home: one chapter per project. The text says what it is and what has been checked; the plate shows the evidence.
import type { ReactNode } from 'react';
import { cx } from '../site.tsx';
import { Page } from '../layout/Page.tsx';
import { Actions, Arrow, Button } from '../text/Button.tsx';
import { Facts, type Labeled } from '../text/Lists.tsx';
import { Kicker } from '../text/Voice.tsx';

interface Text {
  id: string;
  kicker: ReactNode;
  name: string;
  href: string;
  /** The words on the button. */
  action: string;
  line: ReactNode;
  facts?: Labeled[];
}

const Go = ({ href, action, solid }: Pick<Text, 'href' | 'action'> & { solid?: boolean }) => <Actions><Button solid={solid} href={href}>{action} <Arrow /></Button></Actions>;

/** `side` is where the plate goes: beside the text, or under it for a plate as wide as the page. */
export function Chapter({ id, kicker, name, href, action, line, facts = [], side = 'right', plate, below }: Text & {
  side?: 'right' | 'left' | 'below';
  plate: ReactNode;
  /** Something as wide as the page under both. */
  below?: ReactNode;
}) {
  const head = <><Kicker>{kicker}</Kicker><h2 id={`${id}-h`}><a href={href}>{name}</a></h2></>;
  const about = <p className="chapter__line">{line}</p>;
  return (
    <Page hook={cx('chapter', `chapter--${side}`)} id={id} labelledBy={`${id}-h`}>
      {side === 'below' ? (
        <>
          <div className="chapter__text">{head}</div>
          {about}
          <div className="chapter__plate">{plate}</div>
          <Facts items={facts} />
          <Go solid href={href} action={action} />
        </>
      ) : (
        <>
          <div className="chapter__text">
            {head}
            {about}
            <Facts items={facts} />
            <Go solid href={href} action={action} />
          </div>
          <div className="chapter__plate">{plate}</div>
        </>
      )}
      {below && <div className="chapter__below col-full">{below}</div>}
    </Page>
  );
}

/** Two shorter chapters side by side, a hairline between them. */
export function Pair({ children }: { children: ReactNode }) {
  return <Page as="div" hook="pair">{children}</Page>;
}

export function Half({ id, kicker, name, href, action, line, facts, plate }: Text & { plate?: ReactNode }) {
  return (
    <section className="half" id={id} aria-labelledby={`${id}-h`}>
      <Kicker>{kicker}</Kicker>
      <h2 id={`${id}-h`}><a href={href}>{name}</a></h2>
      <p className="chapter__line">{line}</p>
      <div className="half__more">{plate}{facts && <Facts items={facts} />}</div>
      <Go href={href} action={action} />
    </section>
  );
}
