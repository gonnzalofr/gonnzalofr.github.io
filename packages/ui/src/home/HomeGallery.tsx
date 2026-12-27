// Option B Home Architecture: Stark Gallery White primary + Dual-Polarity Horizon Obsidian Hardware Spotlight.
// Pure SSR React primitives — interactive islands (SignalRibbon, PcbSculpture) slot cleanly inside.
import type { ReactNode } from 'react';
import { HorizonBand } from '../layout/HorizonBand.tsx';
import type { Labeled } from '../text/Lists.tsx';

export function SpecLedger({ items }: { items: Labeled[] }) {
  return (
    <dl className="sledger">
      {items.map((it, i) => (
        <div key={i}>
          <dt>{it.label}</dt>
          <dd>{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Act I: Pristine #FFFFFF Stark Gallery White hero + 2-line jet-black display headline + SignalRibbon slot. */
export function GalleryHero({ kicker, line1, line2, lead, primary, secondary, ribbon }: {
  kicker: ReactNode;
  line1: string;
  line2: string;
  lead: ReactNode;
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
  ribbon?: ReactNode;
}) {
  return (
    <section className="ghero" aria-label="Introduction">
      <div className="wrap ghero__body">
        <div className="ghero__top">
          <div>
            <p className="kicker ghero__kicker">{kicker}</p>
            <h1 className="ghero__title">
              <span className="ghero__line">{line1}</span>
              <span className="ghero__line">{line2}</span>
            </h1>
          </div>
          <div className="ghero__aside">
            <p className="ghero__lead">{lead}</p>
            <div className="ghero__actions">
              <a className="btn-solid" href={primary.href}>{primary.label}</a>
              <a className="btn-outline" href={secondary.href}>{secondary.label}</a>
            </div>
          </div>
        </div>
        {ribbon && <div className="ghero__ribbon">{ribbon}</div>}
      </div>
    </section>
  );
}

/** Act II: Dual-Polarity perspective horizon -> full-bleed #0A0B0B Obsidian Hardware Spotlight -> inverse horizon. */
export function ObsidianSpotlight({ id, practiceKicker, practiceLead, practiceMuted, children }: {
  id: string;
  practiceKicker: string;
  practiceLead: string;
  practiceMuted: string;
  children: ReactNode;
}) {
  return (
    <div id={id}>
      <HorizonBand direction="to-dark" size="hero" />
      <section className="spot" data-ground="obsidian" aria-label="Hardware spotlight">
        <div className="wrap">
          <div className="spot__stmt">
            <p className="kicker">{practiceKicker}</p>
            <p className="spot__text">{practiceLead}{' '}<span>{practiceMuted}</span></p>
          </div>
          {children}
        </div>
      </section>
      <HorizonBand direction="to-light" size="hero" />
    </div>
  );
}

/** Cinema-scale hardware proof chapter (used inside ObsidianSpotlight AND Act III Stark Gallery White). */
export function GalleryChapter({ id, kicker, title, desc, specs, cta, visual, reverse = false, wide = false, children }: {
  id?: string;
  kicker: ReactNode;
  title: string;
  desc: ReactNode;
  specs?: Labeled[];
  cta: { href: string; label: string };
  visual: ReactNode;
  reverse?: boolean;
  /** Stacks editorial header above a full-width visual stage (used for HiFi 3D sculpture + renders). */
  wide?: boolean;
  children?: ReactNode;
}) {
  const headingId = id ? `${id}-h` : undefined;
  return (
    <article className={wide ? 'gchap gchap--wide' : 'gchap'} id={id} aria-labelledby={headingId}>
      {wide ? (
        <>
          <div className="gchap__head">
            <div>
              <p className="kicker gchap__kicker">{kicker}</p>
              <h2 className="gchap__title" id={headingId}>{title}</h2>
            </div>
            <p className="gchap__desc">{desc}</p>
          </div>
          <div className="gchap__visual">{visual}</div>
          {children}
          <div className="gchap__cta">
            <a className="btn-solid" href={cta.href}>{cta.label} <span aria-hidden="true">→</span></a>
          </div>
        </>
      ) : (
        <div className={reverse ? 'gchap__split gchap__split--rev' : 'gchap__split'}>
          <div className="gchap__edit">
            <p className="kicker gchap__kicker">{kicker}</p>
            <h2 className="gchap__title" id={headingId}>{title}</h2>
            <p className="gchap__desc">{desc}</p>
            {specs && <SpecLedger items={specs} />}
            <div className="gchap__cta">
              <a className="btn-solid" href={cta.href}>{cta.label} <span aria-hidden="true">→</span></a>
            </div>
          </div>
          <div className="gchap__visual">{visual}</div>
        </div>
      )}
    </article>
  );
}

/** Framed museum plate for XSIM output on obsidian or architectural drawing on #F5F5F5 gallery mat. */
export function MuseumPlate({ head, right, footLeft, footRight, signalDot = false, matGround, children }: {
  head: string;
  right: string;
  footLeft: string;
  footRight: string;
  signalDot?: boolean;
  matGround?: 'plate' | 'obsidian';
  children: ReactNode;
}) {
  return (
    <figure className="mplate">
      <div className="mplate__bar">
        <span>{signalDot && <span className="mplate__dot" aria-hidden="true" />}{head}</span>
        <span>{right}</span>
      </div>
      <div className="mplate__body" data-ground={matGround}>{children}</div>
      <figcaption className="mplate__foot">
        <span>{footLeft}</span>
        <span>{footRight}</span>
      </figcaption>
    </figure>
  );
}

export interface SpotlightPrint {
  src: string;
  width: number;
  height: number;
  alt: string;
  label: string;
  spec: string;
}

/** HiFi spotlight visual: floating 579-part PcbSculpture island on obsidian beside two matte-black studio renders. */
export function SpotlightBoardStage({ sculpture, prints }: {
  sculpture?: ReactNode;
  prints: [SpotlightPrint, SpotlightPrint];
}) {
  return (
    <div className="hifi-spot">
      <div className="hifi-spot__stage">{sculpture}</div>
      <div className="hifi-spot__prints">
        {prints.map((pr) => (
          <figure className="hifi-spot__card" key={pr.src}>
            <div className="hifi-spot__img">
              <img src={pr.src} width={pr.width} height={pr.height} loading="lazy" decoding="async" alt={pr.alt} />
            </div>
            <figcaption className="mplate__foot">
              <span>{pr.label}</span>
              <span>{pr.spec}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

/** 3-column architectural spec strip (used beneath HiFi spotlight sculpture + studio renders). */
export function SpecStrip({ items }: { items: Labeled[] }) {
  return (
    <dl className="sstrip">
      {items.map((it, i) => (
        <div className="sstrip__item" key={i}>
          <dt>{it.label}</dt>
          <dd>{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** 2-column unhurried gallery pairing on Stark Gallery White (04 Rock Your Baby + 05 Student Team Daedalus). */
export function GalleryPair({ left, right }: {
  left: { kicker: ReactNode; title: string; desc: ReactNode; body: ReactNode; cta: { href: string; label: string } };
  right: { kicker: ReactNode; title: string; desc: ReactNode; body: ReactNode; cta: { href: string; label: string } };
}) {
  return (
    <section className="gpair" aria-label="Additional featured work">
      <div className="wrap gpair__grid">
        {[left, right].map((col, idx) => (
          <article className="gpair__col" key={idx}>
            <p className="kicker gchap__kicker">{col.kicker}</p>
            <h2 className="gpair__title">{col.title}</h2>
            <p className="gchap__desc">{col.desc}</p>
            <div className="gpair__body">{col.body}</div>
            <div className="gchap__cta">
              <a className="btn-outline btn-sm" href={col.cta.href}>{col.cta.label} <span aria-hidden="true">→</span></a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export interface ArchiveEntry {
  no: string;
  href: string;
  name: ReactNode;
  stack: string;
  desc: ReactNode;
}

/** Tao Tajima numbered hairline archive (01..06) + modest honest robotics note on Stark Gallery White. */
export function ArchiveIndex({ id, kicker, title, range, items, note }: {
  id?: string;
  kicker: string;
  title: string;
  range: string;
  items: ArchiveEntry[];
  note?: { label: string; text: ReactNode };
}) {
  return (
    <section className="garch" id={id} aria-labelledby={id ? `${id}-h` : undefined}>
      <div className="wrap">
        <div className="garch__head">
          <div>
            <p className="kicker gchap__kicker">{kicker}</p>
            <h2 className="gpair__title" id={id ? `${id}-h` : undefined}>{title}</h2>
          </div>
          <span className="garch__range">{range}</span>
        </div>
        <ol className="garch__list">
          {items.map((it) => (
            <li className="garch__row" key={it.no}>
              <span className="garch__no">{it.no}</span>
              <a className="garch__name" href={it.href}>{it.name}</a>
              <span className="garch__stack">{it.stack}</span>
              <span className="garch__desc">{it.desc}</span>
            </li>
          ))}
        </ol>
        {note && (
          <div className="rnote" data-ground="plate">
            <span className="rnote__label">{note.label}</span>
            <p className="rnote__text">{note.text}</p>
          </div>
        )}
      </div>
    </section>
  );
}
