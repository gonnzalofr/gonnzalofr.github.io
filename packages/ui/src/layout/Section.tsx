// A section of a page: a hairline, the rail (its number, and a reading or a note in mono) and the heading, then its content.
// Without a title it is only the band (the 404's list, the log's entries).
import { Fragment, type ReactNode } from 'react';
import { Page } from './Page.tsx';
import { dots } from '../text/Inline.tsx';
import { Nb } from '../text/Marks.tsx';
import { Kicker } from '../text/Voice.tsx';

/** "1600 steps/rev · 120 mm track" breaks between its parts and nowhere else. */
const parts = (reading: string) => reading.split(' · ').map((part, i) => <Fragment key={i}>{i > 0 && dots(' · ')}<Nb>{part}</Nb></Fragment>);

export function Section({ id, no, reading, title, children }: {
  id?: string;
  /** "01": its place in a case study. */
  no?: string;
  reading?: ReactNode;
  title?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Page hook="sec" id={id} labelledBy={id && title !== undefined ? `${id}-h` : undefined}>
      {title !== undefined && (
        <>
          <div className="sec__rail col-rail">
            {no && <Kicker>{no}</Kicker>}
            {reading !== undefined && <p className="sec__reading">{typeof reading === 'string' ? parts(reading) : reading}</p>}
          </div>
          <h2 className="sec__title col-main" id={id && `${id}-h`}>{title}</h2>
        </>
      )}
      {children}
    </Page>
  );
}
