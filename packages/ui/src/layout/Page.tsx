// .page: the 12-column grid every band of a page is set on.
import type { ReactNode } from 'react';
import { cx } from '../site.tsx';

export function Page({ as: Tag = 'section', hook, id, label, labelledBy, children }: {
  as?: 'section' | 'div' | 'header' | 'nav';
  /** The class of the component this band belongs to (section.css, chapter.css, …). */
  hook?: string;
  id?: string;
  /** Its name for a screen reader, in words or as the id of its heading. */
  label?: string;
  labelledBy?: string;
  children: ReactNode;
}) {
  return <Tag className={cx('page', hook)} id={id} aria-label={label} aria-labelledby={labelledBy}>{children}</Tag>;
}
