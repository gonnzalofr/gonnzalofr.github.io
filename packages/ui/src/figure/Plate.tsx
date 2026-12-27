// A print on its mat, or a proof on obsidian: one image or drawing in a square frame, with a caption bar under it. Plates
// carry the home chapters and the case studies' openings; unlike a Figure, a plate takes no number.
import type { ReactNode } from 'react';
import type { Ground } from '@portfolio/tokens';
import { cx } from '../site.tsx';

export function Plate({ ground = 'plate', ratio, caption, note, label, children }: {
  ground?: Ground;
  /** Hold the frame at this ratio, whatever lies in it. Without one the frame is as tall as its contents. */
  ratio?: '3:2';
  /** Without one there is no caption bar: a plate in small, beside a text that already says what it is. */
  caption?: ReactNode;
  /** The far end of the caption bar. */
  note?: ReactNode;
  /** What the drawing shows, for a drawing made only of lines: the frame is then one image to a screen reader. */
  label?: string;
  children: ReactNode;
}) {
  return (
    <figure className={cx('plate', ratio && 'plate--3x2')} data-ground={ground}>
      <div className="plate__body" {...(label && { role: 'img', 'aria-label': label })}>{children}</div>
      {caption !== undefined && <figcaption className="plate__cap"><span>{caption}</span>{note !== undefined && <span>{note}</span>}</figcaption>}
    </figure>
  );
}

/** A render cut out with wide, empty margins, set larger than its frame so that the frame trims them. `low`: what it shows
 *  is below the middle of its file. */
export function Print({ low, ...image }: { src: string; width: number; height: number; alt: string; low?: boolean }) {
  return <img className={cx('print', low && 'print--low')} {...image} loading="lazy" decoding="async" />;
}

/** Plates side by side, all in one size. */
export function Plates({ children }: { children: ReactNode }) {
  return <div className="plates">{children}</div>;
}

/** A drawing for a plate: 800 units wide, its words kept at one size on any screen (drawing.css). The plate describes it. */
export function Drawing({ height, children }: { height: number; children: ReactNode }) {
  return <div className="draw"><svg viewBox={`0 0 800 ${height}`} aria-hidden="true">{children}</svg></div>;
}
