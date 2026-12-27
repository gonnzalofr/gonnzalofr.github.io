// Case-study visual stages & editorial plates:
// - StageBand: horizon-framed full-bleed obsidian proof stage for hardware waveforms, XSIM output, arena, and 3D PCB
// - CodePlate: stark matte-obsidian RTL / code plate on Stark Gallery White
// - PrintPair: equal 3:2 recessed gallery print mats for HiFi studio CAD renders
// - RevisionGrid: 3-column hairline architectural revision progression cards
import type { ReactNode } from 'react';
import { HorizonBand } from '../layout/HorizonBand.tsx';

export function StageBand({ id, label, children }: { id?: string; label: string; children: ReactNode }) {
  return (
    <div className="stage-wrap" id={id}>
      <HorizonBand direction="to-dark" size="compact" />
      <section className="stage-band" data-ground="obsidian" aria-label={label}>
        <div className="page">{children}</div>
      </section>
      <HorizonBand direction="to-light" size="compact" />
    </div>
  );
}

export function CodePlate({ title, meta, code }: { title: string; meta: string; code: string }) {
  return (
    <div className="rtl-plate col-full" data-ground="obsidian">
      <div className="rtl-plate__bar">
        <span>{title}</span>
        <span>{meta}</span>
      </div>
      <pre className="rtl-plate__pre"><code>{code}</code></pre>
    </div>
  );
}

export interface PrintItem {
  src: string;
  width: number;
  height: number;
  alt: string;
  label: string;
  spec: string;
}

export function PrintPair({ items }: { items: [PrintItem, PrintItem] }) {
  return (
    <div className="print-pair col-full">
      {items.map((it) => (
        <figure className="print-card" key={it.src}>
          <div className="print-card__media" data-ground="plate">
            <img src={it.src} width={it.width} height={it.height} loading="lazy" decoding="async" alt={it.alt} />
          </div>
          <figcaption className="print-card__cap">
            <span>{it.label}</span>
            <span>{it.spec}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export interface RevisionItem {
  tag: string;
  title: string;
  body: ReactNode;
  meta: string;
}

export function RevisionGrid({ items }: { items: RevisionItem[] }) {
  return (
    <div className="rev-grid col-full">
      {items.map((r) => (
        <article className="rev-card" key={r.tag}>
          <span className="rev-card__tag">{r.tag}</span>
          <h3 className="rev-card__title">{r.title}</h3>
          <p className="rev-card__desc">{r.body}</p>
          <p className="rev-card__meta">{r.meta}</p>
        </article>
      ))}
    </div>
  );
}

/** Recessed #F5F5F5 gallery print mat around drawings on Stark Gallery White case studies. */
export function GalleryPlate({ head, meta, children }: { head: string; meta: string; children: ReactNode }) {
  return (
    <div className="gplate col-full" data-ground="plate">
      <div className="gplate__bar">
        <span>{head}</span>
        <span>{meta}</span>
      </div>
      <div className="gplate__body">{children}</div>
    </div>
  );
}
