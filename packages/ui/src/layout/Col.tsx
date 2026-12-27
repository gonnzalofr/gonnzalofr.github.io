// The placement classes: the only way to put something on the 12-column grid (README: "don't set grid-column anywhere
// else"). `span` names a column range in layout/grid.css; there is no other way to give a component a width.
import type { ReactNode } from 'react';

/** rail: the margin on the left. main: beside it; prose is main, held to a readable measure. a, b: the two halves of main. */
export type Span = 'full' | 'rail' | 'main' | 'prose' | 'a' | 'b';
export const col = (span: Span) => `col-${span}`;

export function Col({ as: Tag = 'div', span, id, children }: {
  as?: 'p' | 'div';
  span: Span;
  id?: string;
  children: ReactNode;
}) {
  return <Tag className={col(span)} id={id}>{children}</Tag>;
}
