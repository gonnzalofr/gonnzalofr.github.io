// Prev / next at the end of a case study: the neighboring projects.
import { Page } from '../layout/Page.tsx';
import { Arrow } from '../text/Button.tsx';
import { Kicker } from '../text/Voice.tsx';

export interface TurnTarget { href: string; no: string; name: string }

export function Turn({ prev, next }: { prev: TurnTarget; next: TurnTarget }) {
  return (
    <Page as="nav" hook="turn" label="Previous and next project">
      <a href={prev.href} rel="prev"><Kicker><Arrow to="prev" /> Previous · {prev.no}</Kicker><span className="turn__name">{prev.name}</span></a>
      <a href={next.href} rel="next"><Kicker>Next · {next.no} <Arrow /></Kicker><span className="turn__name">{next.name}</span></a>
    </Page>
  );
}
