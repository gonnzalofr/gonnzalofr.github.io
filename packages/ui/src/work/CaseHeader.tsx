// A case study's header on Stark Gallery White: kicker (context · dates), project name, deck,
// four metadata cells (role, stack, board, status), optional zero-JS Short/Full reading depth toggle,
// and optional lead artwork/ribbon as children.
import type { ReactNode } from 'react';
import { PageHeader } from '../layout/PageHeader.tsx';
import { MetaRow, type Labeled } from '../text/Lists.tsx';
import { ReadingDepth } from './ReadingDepth.tsx';

export function CaseHeader({ kicker, name, deck, cells, depth = false, children }: {
  kicker: ReactNode;
  name: string;
  deck: ReactNode;
  cells: Labeled[];
  /** Include the zero-JS Short / Full reading-depth toggle inside the case header. */
  depth?: boolean;
  children?: ReactNode;
}) {
  return (
    <PageHeader kicker={kicker} title={name} deck={deck}>
      <MetaRow items={cells} />
      {depth && <ReadingDepth />}
      {children}
    </PageHeader>
  );
}
