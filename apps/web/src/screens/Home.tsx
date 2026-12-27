// Home. On obsidian: what this is, in two lines, beside the board taken apart. Across the horizon, on white: how the work
// is done, then a chapter for each project, the last of them sharing a row with the student team, and everything smaller
// as an index. The two instruments come from the route, through slots (only an Astro route can hydrate a component).
import type { ReactNode } from 'react';
import { Arrow, Archive, Button, Chapter, Half, Hero, Inline, Pair, Statement } from '@portfolio/ui';
import { builds, projects, roboticsHackathon, team, views, type Project } from '@portfolio/content';
import { evidence } from '../figures/plates';
import { screen } from './screen';

const facts = (rows: { label: string; value: string }[]) => rows.map((f) => ({ label: f.label, value: <Inline html={f.value} /> }));

/** What a project's chapter says; its plate is in figures/plates.tsx. */
function chapter(p: Project) {
  const shown = evidence[p.slug];
  if (!shown) throw new Error(`no plate for ${p.slug}: add one in src/figures/plates.tsx`);
  return {
    text: {
      id: p.anchor,
      kicker: <Inline html={views.chapterKicker(p)} />,
      name: p.shortName,
      href: `work/${p.slug}.html`,
      action: 'Read the case study',
      line: <Inline html={p.band.line} />,
      facts: facts(views.chapterFacts(p)),
    },
    ...shown,
  };
}

function Home({ sculpture, ribbon }: { sculpture?: ReactNode; ribbon?: ReactNode }) {
  const chapters = projects.slice(0, -1), last = chapter(projects.at(-1)!);
  return (
    <main id="main">
      <Hero
        kicker={<Inline html={views.homeKicker} />}
        title={['Built from silicon', 'to software.']}
        deck="I study Electrical Engineering at TU/e and build across FPGAs, 4-layer PCBs, embedded C, robotics, AI and software."
        actions={<><Button solid href="#work">Explore builds</Button><Button href="work/hdmi-dvi-transmitter.html">HDMI case study <Arrow /></Button></>}
        art={sculpture}
      />

      <Statement kicker="How I work" quiet="What I care about is verification: every project below says what has been checked and what has not.">
        I like working the whole length of a device rather than one layer of it: the board, the HDL, the firmware, and the software that ties a bench together.
      </Statement>

      <div id="work">
        {chapters.map((p) => {
          const { text, side, chapter: plate } = chapter(p);
          return <Chapter key={p.slug} {...text} side={side} plate={plate} below={p.slug === 'hdmi-dvi-transmitter' && ribbon} />;
        })}

        <Pair>
          <Half {...last.text} plate={last.chapter} />
          <Half
            id="team"
            kicker={<Inline html={views.teamKicker} />}
            name={team.name}
            href={team.path}
            action="Read the notes"
            line={<Inline html={team.line} />}
            facts={facts(team.aircraft)}
          />
        </Pair>

        <Archive
          id="builds"
          kicker={`${views.archiveNo} · Archive`}
          title="Smaller builds"
          range={<Inline html={views.archiveRange} />}
          items={builds.map((b, i) => ({
            href: `work/index.html#${b.id}`,
            no: views.chapterNo(i + 1),
            name: <Inline html={b.title} />,
            tags: <Inline html={views.buildKicker(b)} />,
            line: b.line,
          }))}
          note={{ label: <Inline html={roboticsHackathon.title} />, when: <Inline html={views.roboticsWhen} />, text: <Inline html={roboticsHackathon.line} /> }}
        />
      </div>
    </main>
  );
}

export default screen(Home);
