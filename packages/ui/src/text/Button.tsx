// Links that are the next thing to do on a page: a row of square buttons, the first of them solid.
import type { ReactNode } from 'react';
import { cx } from '../site.tsx';

export function Actions({ children }: { children: ReactNode }) {
  return <p className="act">{children}</p>;
}

export function Button({ href, solid, rel, children }: { href: string; solid?: boolean; rel?: 'noopener'; children: ReactNode }) {
  return <a className={cx('btn', solid && 'btn--solid')} href={href} rel={rel}>{children}</a>;
}

/** The button that prints the page. It needs a script, so it stays hidden until site.js has found it. */
export function PrintButton({ children }: { children: ReactNode }) {
  return <button className="btn" type="button" hidden data-print="">{children}</button>;
}

/** The arrow after a link's words, for the eye only. */
export const Arrow = ({ to = 'next' }: { to?: 'next' | 'prev' | 'out' }) => <span aria-hidden="true">{{ next: '→', prev: '←', out: '↗' }[to]}</span>;
