// What every case study takes from its project's data: the first act (kicker, name, deck, the four cells) and the
// prev/next links at the end, in case-study order.
import type { ReactNode } from 'react';
import { CaseHero, Inline, Turn, type TurnTarget } from '@portfolio/ui';
import { views, type Project } from '@portfolio/content';

/** `art`: one piece of evidence beside the name. `lab`: the instrument across the page under both, at #`labId`. */
export function ProjectOpening({ project: p, art, lab, labId }: { project: Project; art: ReactNode; lab?: ReactNode; labId?: string }) {
  return (
    <CaseHero
      kicker={<>{p.no} · <Inline html={views.caseKicker(p)} /></>}
      name={p.name}
      deck={<Inline html={p.case.deck} />}
      cells={[
        { label: 'Role', value: <Inline html={p.case.role} /> },
        { label: 'Stack', value: <Inline html={p.case.stack} /> },
        { label: 'Board', value: <Inline html={p.case.board} /> },
        { label: 'Status', value: <Inline html={views.caseStatus(p)} /> },
      ]}
      art={art}
      lab={lab}
      labId={labId}
    />
  );
}

const target = (p: Project): TurnTarget => ({ href: `${p.slug}.html`, no: p.no, name: p.shortName });

export function ProjectTurn({ project }: { project: Project }) {
  const { prev, next } = views.turn(project.slug);
  return <Turn prev={target(prev)} next={target(next)} />;
}
