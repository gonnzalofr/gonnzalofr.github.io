// The dev kit: every component in examples.tsx, on both page grounds, then the islands. Served at /dev/kit by `pnpm dev`
// only (see apps/web/tools/dev-routes.mjs); a build never contains it. Its CSS (kit.css) is imported by that route alone.
import type { ReactNode } from 'react';
import { grounds } from '@portfolio/tokens';
import { Figure, Mono, Page, Prose, SiteProvider, useSite, type Site } from '../index.ts';
import { examples, islandGrounds, kitGrounds, type Example, type Group, type KitGround } from './examples.tsx';

const groups: Group[] = ['Chrome', 'Layout', 'Text', 'Figure', 'Work', 'Home', 'CV'];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

function Item({ example, ground }: { example: Example; ground: KitGround }) {
  const id = (name: string) => `${ground}-${name}`;
  const shown = example.render({ ground, id, root: useSite().root });
  return (
    <div className="devkit__item" id={id(`kit-${slug(example.title)}`)}>
      <Page as="div"><p className="devkit__label col-full"><span>{example.title}</span> <span>{example.covers.join(' · ')}</span></p></Page>
      {example.note && <Page as="div"><p className="devkit__note col-full">{example.note}</p></Page>}
      {example.frame === 'bare' ? shown : <Page as="div">{shown}</Page>}
    </div>
  );
}

function GroundSection({ ground, first }: { ground: KitGround; first: boolean }) {
  return (
    <section className="devkit__ground" data-ground={ground} aria-labelledby={`${ground}-h`}>
      <Page as="div">
        <h2 className="devkit__ground-name col-full" id={`${ground}-h`}>{ground}</h2>
        <p className="devkit__note col-full">{`${grounds[ground].g} · ${grounds[ground].ink} ink`}</p>
      </Page>
      {groups.map((group) => (
        <div className="devkit__group" key={group}>
          <Page as="div"><h3 className="devkit__group-name kicker col-full">{group}</h3></Page>
          {examples.filter((e) => e.group === group && (first || !e.once)).map((e) => <Item key={e.title} example={e} ground={ground} />)}
        </div>
      ))}
    </section>
  );
}

/** The hydrated islands, passed through named slots by the route. */
export interface IslandSlots { encoder?: ReactNode; arena?: ReactNode; sculpture?: ReactNode; ribbon?: ReactNode; board?: ReactNode }

const islands: { slot: keyof IslandSlots; name: keyof typeof islandGrounds; where: string; id?: string }[] = [
  { slot: 'encoder', name: 'TmdsEncoder', where: 'the HDMI page opens with it' },
  { slot: 'arena', name: 'VenusArena', where: 'the Venus page opens with it' },
  { slot: 'sculpture', name: 'PcbSculpture', where: 'home and the HiFi page open with it' },
  { slot: 'ribbon', name: 'SignalRibbon', where: 'home and the HDMI page' },
  { slot: 'board', name: 'BoardViewer', where: 'the HiFi page', id: 'fig-board' },
];

export function Kit({ site, ...slots }: { site: Site } & IslandSlots) {
  return (
    <SiteProvider site={site}>
      <main id="main" className="devkit">
        <Page as="div">
          <h1 className="devkit__title col-full">Dev kit</h1>
          <Prose>Every component of <Mono>@portfolio/ui</Mono> on both grounds, from the list in <Mono>packages/ui/src/kit/examples.tsx</Mono>. This page exists under <Mono>pnpm dev</Mono> only. The tweaks bar (bottom left) changes the tokens live.</Prose>
          <p className="devkit__toc col-prose">{kitGrounds.map((g) => <a key={g} href={`#${g}-h`}>{g}</a>)}<a href="#islands-h">islands</a></p>
        </Page>
        {kitGrounds.map((g, i) => <GroundSection key={g} ground={g} first={i === 0} />)}
        <Page as="div">
          <h2 className="devkit__ground-name col-full" id="islands-h">islands</h2>
          <p className="devkit__note col-full">hydrated; their ids are fixed, so each is shown once, on its own page’s ground</p>
        </Page>
        {islands.map(({ slot, name, where, id }) => (
          <section className="devkit__ground" data-ground={islandGrounds[name]} aria-label={name} key={slot}>
            <Page as="div"><Figure placement="bleed" mat={false} id={id} caption={`${name}: ${where}.`}>{slots[slot]}</Figure></Page>
          </section>
        ))}
      </main>
    </SiteProvider>
  );
}
