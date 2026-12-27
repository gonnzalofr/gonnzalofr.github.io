// The versions of one thing, side by side: a number, what it had, and its render once there is one to show.
import type { ReactNode } from 'react';
import { usePublished } from '../site.tsx';
import { Kicker } from '../text/Voice.tsx';

export interface Revision { no: ReactNode; text: ReactNode; image: { src: string; width: number; height: number; alt: string } }

/** The renders appear together: none is shown while any of the files is still a placeholder. */
export function Revisions({ items }: { items: Revision[] }) {
  const shown = usePublished(...items.map((r) => r.image.src));
  return (
    <ol className="revs col-main">
      {items.map((r, i) => (
        <li key={i}>
          {shown && <img {...r.image} loading="lazy" decoding="async" />}
          <Kicker>{r.no}</Kicker>
          <p>{r.text}</p>
        </li>
      ))}
    </ol>
  );
}
