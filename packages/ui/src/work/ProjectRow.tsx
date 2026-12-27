// A project on the work index: its evidence on a small plate, its name over a deck and a notice, and stack · when · status.
import type { ReactNode } from 'react';
import { Kicker } from '../text/Voice.tsx';

export function ProjectRow({ id, no, name, href, deck, notice, meta, plate }: {
  id: string;
  no: string;
  name: string;
  href: string;
  deck: ReactNode;
  notice: ReactNode;
  meta: ReactNode[];
  plate: ReactNode;
}) {
  return (
    <article className="row col-full" id={id}>
      <div className="row__plate">{plate}</div>
      <div className="row__text">
        <Kicker>{no}</Kicker>
        <h3><a href={href}>{name}</a></h3>
        <p>{deck}</p>
        <p className="row__notice">{notice}</p>
      </div>
      <ul className="row__meta">
        {meta.map((m, i) => <li key={i}>{m}</li>)}
      </ul>
    </article>
  );
}
