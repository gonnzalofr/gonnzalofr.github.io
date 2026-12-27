// The living style guide's content: one example per component (or per small family of them), shown by the dev kit
// (Kit.tsx) on both of the grounds a page is set on. The data is made up and short; what matters is the component's own
// markup and CSS.
//
// A new component needs an entry here: a test (test/kit.test.tsx) fails while an exported component is in no `covers`.
// Add the entry to the group of the folder the component lives in, with the props a real page would pass.
import type { ReactNode } from 'react';
import type { Ground } from '@portfolio/tokens';
import {
  Actions, Archive, Arrow, ArrowMarker, Button, CaseHero, Chapter, Checklist, Col, Curriculum, CvBlock, CvEntries, CvHead, CvRows, CvSheet,
  Deck, Diagram, Drawing, EntryBody, EntryList, Envelope, EnvelopeLabel, Facts, Figure, Full, Half, Hatch, Hero, HorizonBand, Inline, Kicker,
  LinkList, Listing, MetaCells, Mono, Name, Nb, PageHeader, Pair, Photo, PhotoFigure, Plate, Plates, Print, PrintButton, ProjectRow, Prose,
  PullQuote, Revisions, ScaleBar, Section, SiteHeader, Statement, Status, Turn, Vh,
} from '../index.ts';

export type Group = 'Chrome' | 'Layout' | 'Text' | 'Figure' | 'Work' | 'Home' | 'CV';

/** The grounds the kit goes through: the two a page is set on. The third, `plate`, is the mat inside them (Figure, Plate). */
export const kitGrounds = ['obsidian', 'white'] as const satisfies readonly Ground[];
export type KitGround = (typeof kitGrounds)[number];

export interface Example {
  group: Group;
  title: string;
  /** The exported components this example shows (a test checks that every exported component is in one). */
  covers: string[];
  /** What to look at, in a line. */
  note?: string;
  /** The component sets an id (or is a landmark) the page can hold only once: shown on the first ground only. */
  once?: boolean;
  /** 'bare': the component is a band of the page or a landmark itself, so it is not put inside a `.page`. */
  frame?: 'page' | 'bare';
  /** `id` makes an id unique per ground; `root` is the prefix for a path from the site root (assets/…). */
  render: (ctx: { ground: KitGround; id: (name: string) => string; root: string }) => ReactNode;
}

const frameFile = 'assets/hdmi-frame-640x480.png', boardFile = 'assets/pcb/board-34.webp';
const lorem = 'The board, the HDL, the firmware and the Python that ties a bench together: one device, the whole length of it.';
const facts = [{ label: 'Role', value: 'Everything' }, { label: 'Stack', value: 'Verilog · XSIM' }, { label: 'Board', value: 'PYNQ-Z2' }, { label: 'Status', value: <Status value="in progress" /> }];

const board = (root: string) => <Print src={root + boardFile} width={1500} height={900} low alt="A matte-black circuit board from above at an angle." />;
const sketch = <Drawing height={260}><rect className="f-box" x="1" y="60" width="300" height="140" /><text className="t-ink" x="24" y="138">a block</text><path d="M301 130H480" /><rect className="f-box" x="480" y="60" width="319" height="140" /><text x="503" y="138">another one</text></Drawing>;

const project = (id: string) => ({
  id, kicker: '01 · personal project', name: 'A project name', href: '#', action: 'Read the case study',
  line: 'Two or three lines about what it is, what has been checked, and what has not been built yet.',
  facts: [{ label: 'Checked', value: 'every symbol, in simulation' }, { label: 'Next', value: 'the serializer' }],
});

export const examples: Example[] = [
  // ---- Chrome
  {
    group: 'Chrome', title: 'Site header', covers: ['SiteHeader'], frame: 'bare',
    note: 'The horizon mark and the name, then the site’s links. It takes the ground the page opens on.',
    render: ({ ground }) => <SiteHeader ground={ground} current="work-case" cases={[{ label: 'HDMI', path: '#', current: true }, { label: 'Venus', path: '#' }]} hasLog />,
  },
  {
    group: 'Chrome', title: 'Contact footer', covers: ['Footer'], once: true,
    note: 'Closes every page, this one too: it is the footer at the bottom of this page (its id is fixed).',
    render: () => <Prose>See the end of the page.</Prose>,
  },
  {
    group: 'Chrome', title: 'Previous and next project', covers: ['Turn'], frame: 'bare',
    render: () => <Turn prev={{ href: '#', no: '01', name: 'A project' }} next={{ href: '#', no: '03', name: 'Another project' }} />,
  },

  // ---- Layout
  {
    group: 'Layout', title: 'Placement', covers: ['Col', 'Page'],
    note: 'Col span is the only way to put something on the 12-column grid.',
    render: () => (
      <>
        <Col span="full">full: the whole width.</Col>
        <Col span="rail">rail: the margin on the left.</Col>
        <Col span="main">main: beside the rail.</Col>
        <Col span="prose">prose: main, held to a readable measure.</Col>
        <Col span="a">a: the left half of main.</Col>
        <Col span="b">b: the right half.</Col>
      </>
    ),
  },
  {
    group: 'Layout', title: 'Horizon', covers: ['HorizonBand', 'Opening'], frame: 'bare',
    note: 'The line between the two grounds. An Opening is a page’s first act with this band under it: see the three heroes below.',
    render: () => <HorizonBand size="case" />,
  },
  {
    group: 'Layout', title: 'Page header', covers: ['PageHeader'], frame: 'bare',
    note: 'The kicker, the one h1 and the deck, on a page that has no opening act.',
    render: () => <PageHeader kicker="Personal project · Jul 2026 – present" title="A page title" deck="One sentence about what the page holds." />,
  },
  {
    group: 'Layout', title: 'Section', covers: ['Section'], frame: 'bare',
    note: 'The rail stays in view while its section goes by.',
    render: ({ id }) => (
      <Section id={id('section')} no="01" reading="3 entries · checked in simulation" title="A section">
        <Prose>The hairline, the number and the reading in the rail, the heading, then the content.</Prose>
      </Section>
    ),
  },

  // ---- Text
  {
    group: 'Text', title: 'The quiet voice', covers: ['Kicker', 'Deck', 'Prose'],
    note: 'What goes around a big name. None of these takes a size.',
    render: () => (
      <>
        <Col span="prose"><Kicker>Kicker · context and dates</Kicker><Deck>The deck: one sentence under a title.</Deck></Col>
        <Prose>{lorem}</Prose>
      </>
    ),
  },
  {
    group: 'Text', title: 'Inline marks', covers: ['Nb', 'Mono', 'Vh', 'Name', 'Status', 'Inline'],
    note: 'Quantities stay on one line, identifiers are set in mono, a status is words. The hidden text is for screen readers.',
    render: () => (
      <Prose>
        <Name given="Given" family="Family Name" />{' · '}
        <Nb>25.175 MHz</Nb>{' · '}<Mono>decode(encode(d)) == d</Mono>{' · '}<Status value="in progress" />{' · '}<Status value="complete" />{' · '}<Status value="design only" />{' · '}
        <Vh>read by screen readers only</Vh>
        <Inline html={'inline copy with a <span class="nb">4.0 m</span> quantity and a <a href="#">link</a>'} />
      </Prose>
    ),
  },
  {
    group: 'Text', title: 'Pull quote', covers: ['PullQuote'],
    render: () => <PullQuote kicker="verification"><Mono>decode(encode(d)) == d</Mono>, on every symbol.</PullQuote>,
  },
  {
    group: 'Text', title: 'Buttons', covers: ['Actions', 'Button', 'PrintButton', 'Arrow'],
    note: 'One solid button in a row. The print button is hidden until site.js has bound it.',
    render: () => (
      <Col span="main">
        <Actions>
          <Button solid href="#">The next thing <Arrow /></Button>
          <Button href="#">Another way in</Button>
          <Button href="#" rel="noopener">Somewhere else <Arrow to="out" /></Button>
          <PrintButton>Print</PrintButton>
        </Actions>
      </Col>
    ),
  },
  {
    group: 'Text', title: 'Labels and values', covers: ['MetaCells', 'Facts'],
    note: 'The cells under a title, and the same facts as a ledger.',
    render: () => (
      <>
        <Col span="a"><MetaCells items={facts} /></Col>
        <Col span="b"><Facts items={facts} /></Col>
      </>
    ),
  },
  {
    group: 'Text', title: 'Checklist', covers: ['Checklist'],
    note: 'The state in words, with a drawn box (ticked when done). Only what is still open takes the signal color.',
    render: () => (
      <Checklist items={[
        { state: 'done', text: 'Timing generator' }, { state: 'in progress', text: 'Serializer' },
        { state: 'not built', text: 'Board bring-up' }, { state: 'not finished', text: 'Layout review' },
      ]} />
    ),
  },
  {
    group: 'Text', title: 'Entries and links', covers: ['EntryList', 'LinkList'],
    render: ({ id }) => (
      <>
        <EntryList items={[
          { id: id('entry-a'), kicker: 'Coursework · 2025', title: 'A smaller build', body: 'One line about what it is.' },
          { id: id('entry-b'), kicker: 'Side project · 2026', title: 'Another one', body: 'And one line about this.' },
        ]} />
        <LinkList items={[{ href: '#', label: 'Work', note: 'its case studies' }, { href: '#', label: 'CV', note: 'one page' }]} />
      </>
    ),
  },
  {
    group: 'Text', title: 'Log entry body', covers: ['EntryBody'],
    note: 'A Markdown body rendered to HTML at build time; the one place a string becomes markup.',
    render: () => <EntryBody html="<p>A paragraph of an entry, as Astro rendered it from the Markdown.</p><ul><li>a list item</li><li>another</li></ul>" />,
  },

  // ---- Figure
  {
    group: 'Figure', title: 'Figure with a drawing', covers: ['Figure', 'FigScroll', 'Diagram', 'ArrowMarker'],
    note: 'Numbered in render order, on the recessed mat. The scroll box is a tab stop labeled by the caption.',
    render: ({ id }) => (
      <Figure placement="right" caption="A drawing from real numbers, in the ink of its mat.">
        <Diagram viewBox="0 0 800 110" title="A box, and an arrow to another box.">
          <defs><ArrowMarker id={id('arr')} /></defs>
          <rect className="crisp f-box" x="1" y="24" width="220" height="60" /><text className="t-ink" x="16" y="59">encoder</text>
          <line className="s-axis" x1="221" y1="54" x2="400" y2="54" markerEnd={`url(#${id('arr')})`} />
          <rect className="crisp f-box" x="402" y="24" width="220" height="60" /><text x="417" y="59">serializer</text>
        </Diagram>
      </Figure>
    ),
  },
  {
    group: 'Figure', title: 'Hatch', covers: ['Hatch'], once: true,
    note: 'Defined once per page: the CSS fills with url(#hatch).',
    render: () => (
      <Figure placement="bleed" caption="What is not there: blanking, copper that was poured away.">
        <Diagram viewBox="0 0 800 110" title="A hatched box."><defs><Hatch stroke="s-axis" /></defs><rect className="crisp f-hatch" x="1" y="24" width="400" height="60" /></Diagram>
      </Figure>
    ),
  },
  {
    group: 'Figure', title: 'Photograph', covers: ['Photo', 'PhotoFigure'],
    note: 'PhotoFigure renders nothing, and takes no number, while its file is a placeholder.',
    render: ({ root }) => (
      <>
        <PhotoFigure placement="right" src={root + frameFile} width={640} height={480} alt="A 640 by 480 frame with three red ramps." caption="A published image." />
        <Col span="a"><Photo src={root + frameFile} width={640} height={480} alt="The same image, bare." /></Col>
      </>
    ),
  },
  {
    group: 'Figure', title: 'Plates', covers: ['Plate', 'Plates', 'Print', 'Drawing'],
    note: 'A print on its mat, a drawing whose words keep one size at any width, and a proof on obsidian. A plate takes no number.',
    render: ({ root }) => (
      <>
        <Col span="full">
          <Plates>
            <Plate ratio="3:2" caption="A studio render" note="design study">{board(root)}</Plate>
            <Plate ratio="3:2" caption="A drawing" note="800 units wide" label="Two blocks and the line between them.">{sketch}</Plate>
          </Plates>
        </Col>
        <Col span="a"><Plate ground="obsidian" caption="On obsidian" label="The same two blocks.">{sketch}</Plate></Col>
      </>
    ),
  },
  {
    group: 'Figure', title: 'Timing envelope', covers: ['Envelope', 'EnvelopeLabel', 'ScaleBar'],
    note: 'The labels leave as the envelope gets smaller.',
    render: ({ root }) => (
      <Col span="main">
        <Envelope>
          <img src={root + frameFile} width="640" height="480" loading="lazy" alt="A 640 by 480 frame with three red ramps." />
          <EnvelopeLabel side="right">blanking 160</EnvelopeLabel>
          <EnvelopeLabel side="bottom">blanking 45 lines</EnvelopeLabel>
        </Envelope>
        <ScaleBar length={800} marks={[{ at: 0 }, { at: 256, repeat: true }, { at: 512, repeat: true }, { at: 640 }, { at: 800 }]} />
      </Col>
    ),
  },
  {
    group: 'Figure', title: 'Source code', covers: ['Listing'],
    note: 'Always on obsidian. A pane is a tab stop only when its code scrolls (site.js).',
    render: ({ id }) => (
      <Listing
        file="counter.v" note="Verilog · in simulation" caption="Two of the module’s blocks."
        panes={[
          { id: id('pane-a'), label: 'the register', code: 'always @(posedge clk) begin\n    if (rst) count <= 0;   // synchronous\n    else     count <= count + 1;\nend' },
          { id: id('pane-b'), label: 'the flag', code: '// high for one clock\nassign last = (count == LIMIT - 1);' },
        ]}
      />
    ),
  },

  // ---- Work
  {
    group: 'Work', title: 'A case study’s first act', covers: ['CaseHero', 'ReadingDepth', 'DepthNote', 'Full'], once: true, frame: 'bare',
    note: 'Choose Short: the paragraph under the horizon goes, and a line offers the way back. No script does this.',
    render: () => (
      <>
        <CaseHero
          kicker="Personal project · Jul 2026 – present" name="A project name" deck="One sentence about what it is and how it was checked."
          cells={facts} art={<Plate ground="obsidian" caption="Its evidence" label="Two blocks and the line between them.">{sketch}</Plate>}
        />
        <Section><Prose>Both readings have this paragraph.</Prose><Full><Prose>Only the full one has this.</Prose></Full></Section>
      </>
    ),
  },
  {
    group: 'Work', title: 'Work-index row', covers: ['ProjectRow'],
    note: 'The whole row opens the project; only its name is the link.',
    render: ({ id, root }) => (
      <ProjectRow
        id={id('row')} no="01" name="A project name" href="#" deck="One line about what it is."
        notice={<><Mono>decode(encode(d)) == d</Mono> on every symbol.</>}
        meta={['Verilog · XSIM', 'Jul 2026 – present', <Status key="s" value="in progress" />]}
        plate={<Plate ratio="3:2">{board(root)}</Plate>}
      />
    ),
  },
  {
    group: 'Work', title: 'Revisions', covers: ['Revisions'],
    note: 'The renders appear once none of them is a placeholder.',
    render: ({ root }) => (
      <Revisions items={['Rev 1', 'Rev 2', 'Rev 3'].map((no) => ({ no, text: 'What this version had, and what it taught.', image: { src: root + boardFile, width: 1500, height: 900, alt: `${no} of the board.` } }))} />
    ),
  },
  {
    group: 'Work', title: 'Curriculum', covers: ['Curriculum'],
    render: () => (
      <Curriculum years={[{ n: 1, dates: 'Sep 2025 – Jul 2026', line: 'complete · 60 ECTS', quartiles: [
        { state: 'complete', courses: [{ code: '5EWC0', name: 'Challenge', type: 'core', ects: 5 }, { code: '5EWC0', name: 'Challenge', type: 'continued' }] },
        { state: 'in progress', courses: [{ code: '5ESA0', name: 'Signals', type: 'core', ects: 5 }] },
      ] }]} />
    ),
  },

  // ---- Home
  {
    group: 'Home', title: 'Hero', covers: ['Hero'], frame: 'bare', once: true,
    note: 'The first act: two lines, one sentence, two ways in, and one thing to look at.',
    render: ({ root }) => (
      <Hero
        kicker="Electrical Engineering · TU/e" title={['Two lines', 'and no more.']} deck="One sentence about the work and what it covers."
        actions={<><Button solid href="#">Explore builds</Button><Button href="#">A case study</Button></>} art={board(root)}
      />
    ),
  },
  {
    group: 'Home', title: 'Statement', covers: ['Statement'], frame: 'bare',
    render: () => <Statement kicker="How I work" quiet="The rest of it goes on in the quieter ink.">A few lines about how the work is done, large, before the work itself.</Statement>,
  },
  {
    group: 'Home', title: 'Chapters', covers: ['Chapter'], frame: 'bare',
    note: 'One project each. The plate goes right, left, or under the text at the width of the page.',
    render: ({ id, root }) => (
      <>
        <Chapter {...project(id('chapter-right'))} plate={<Plate caption="The evidence" note="on its mat" label="Two blocks and the line between them.">{sketch}</Plate>} />
        <Chapter {...project(id('chapter-left'))} side="left" plate={<Plate caption="The evidence" note="on the left" label="Two blocks and the line between them.">{sketch}</Plate>} />
        <Chapter {...project(id('chapter-below'))} side="below" plate={<Plates><Plate ratio="3:2" caption="One view">{board(root)}</Plate><Plate ratio="3:2" caption="Another">{board(root)}</Plate></Plates>} />
      </>
    ),
  },
  {
    group: 'Home', title: 'Two shorter chapters', covers: ['Pair', 'Half'], frame: 'bare',
    render: ({ id }) => (
      <Pair>
        <Half {...project(id('half-a'))} plate={<Plate caption="The evidence" label="Two blocks and the line between them.">{sketch}</Plate>} />
        <Half {...project(id('half-b'))} />
      </Pair>
    ),
  },
  {
    group: 'Home', title: 'Archive', covers: ['Archive'], frame: 'bare',
    note: 'A hairline row per build, and one thing that is not a build.',
    render: ({ id }) => (
      <Archive
        id={id('archive')} kicker="Smaller builds" title="Archive" range="01 – 02"
        items={[{ href: '#a', no: '01', name: 'A smaller build', tags: 'coursework · 2025', line: 'One line about it.' }, { href: '#b', no: '02', name: 'Another', tags: 'side project · 2026', line: 'And one about this.' }]}
        note={{ label: 'Also', when: '2026', text: 'One more thing, in a sentence.' }}
      />
    ),
  },

  // ---- CV
  {
    group: 'CV', title: 'Masthead', covers: ['CvHead'], frame: 'bare', once: true,
    render: () => (
      <CvHead
        kicker="Curriculum vitae" name={<Name given="Given" family="Family Name" />} deck="One sentence about the study and what it is for."
        cells={[{ label: 'Email', value: <a href="#">name@example.com</a> }, { label: 'Site', value: <a href="#">example.com</a> }]}
        actions={<><Button solid href="#">Download A4 PDF</Button><PrintButton>Print</PrintButton></>}
      />
    ),
  },
  {
    group: 'CV', title: 'Sheet', covers: ['CvSheet', 'CvBlock', 'CvEntries', 'CvRows'], frame: 'bare',
    note: 'Two columns on screen and on paper: global/print.css fits the same markup on one A4 page.',
    render: ({ id }) => (
      <CvSheet
        main={<CvBlock id={id('cv-work')} title="Projects" reading="2 entries"><CvEntries entries={[{ date: 'Jul 2026 – present', role: 'A project name', text: 'What it is and how it was checked.' }, { date: '2025 – 26', role: 'Another project', text: 'What was built, by how many.' }]} /></CvBlock>}
        side={<CvBlock id={id('cv-skills')} title="Skills" reading="by area"><CvRows rows={[{ label: 'Languages', text: 'Verilog, C, Python' }, { label: 'Tools', text: 'Vivado, KiCad' }]} /></CvBlock>}
      />
    ),
  },
];

/** The islands, hydrated by the kit's route (a component gets a `client:*` directive only in an .astro file). Their ids are
 *  fixed, so each is shown once, on the ground its page uses. */
export const islandGrounds = {
  TmdsEncoder: 'obsidian', VenusArena: 'obsidian', PcbSculpture: 'obsidian',
  SignalRibbon: 'white', BoardViewer: 'white',
} as const satisfies Record<string, KitGround>;
