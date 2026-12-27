// The living style guide's content: one example per component (or small family), shown by Kit.tsx on every ground
// (obsidian, white, plate). Every exported component in packages/ui/src/index.ts must appear in `covers`, and every
// island in packages/ui/package.json must appear in `islandGrounds` (verified by test/kit.test.tsx).
import type { ReactNode } from 'react';
import type { Ground } from '@portfolio/tokens';
import {
  ArchiveIndex, ArrowMarker, CaseHeader, Checklist, CodePlate, Col, Curriculum, CvSheet, Deck, DepthBanner, DepthFull,
  Diagram, EntryBody, EntryList, Envelope, EnvelopeLabel, Figure, GalleryChapter, GalleryHero, GalleryPair, GalleryPlate,
  H2, Hatch, HorizonBand, Inline, Kicker, LinkList, MarginNote, MetaRow, Mono, MuseumPlate, Name, Nb, ObsidianSpotlight,
  PageHeader, Photo, PhotoFigure, PrintPair, ProjectRow, Prose, ProseBlock, PullQuote, ReadingDepth, RevisionGrid,
  ScaleBar, Section, SiteHeader, SpecLedger, SpecStrip, SpotlightBoardStage, StageBand, Status, Turn, Vh,
} from '../index.ts';

export type Group = 'Chrome' | 'Layout' | 'Text' | 'Figure' | 'Work' | 'Home';

export interface Example {
  group: Group;
  title: string;
  covers: string[];
  note?: string;
  once?: boolean;
  frame?: 'page' | 'bare';
  render: (ctx: { ground: Ground; id: (name: string) => string; root: string }) => ReactNode;
}

const other: Record<Ground, [Ground, Ground]> = {
  obsidian: ['white', 'plate'],
  white: ['obsidian', 'plate'],
  plate: ['obsidian', 'white'],
};

const frameFile = 'assets/hdmi-frame-640x480.png';
const boardFile = 'assets/pcb/board-34.webp';
const lorem = 'The board, the HDL, the firmware and the Python that ties a bench together: one device, the whole length of it.';

const drawing = (
  <>
    <rect className="crisp" x="40" y="30" width="200" height="60" />
    <text className="t-ink" x="52" y="66">encoder</text>
    <line className="s-axis" x1="240" y1="60" x2="420" y2="60" markerEnd="url(#arr-kit)" />
    <rect className="crisp f-hatch" x="430" y="30" width="200" height="60" />
    <text x="440" y="108">blanking</text>
  </>
);

export const examples: Example[] = [
  // ---- Chrome
  {
    group: 'Chrome', title: 'Site header', covers: ['SiteHeader'], once: true, frame: 'bare',
    note: 'Ultra-minimal gallery bar: geometric mark + direct links.',
    render: () => <SiteHeader current="work-index" hasLog />,
  },
  {
    group: 'Chrome', title: 'Contact footer', covers: ['Footer'], once: true,
    note: 'Closes every page; rendered once at the bottom of the document.',
    render: () => <Prose>See the end of the page.</Prose>,
  },
  {
    group: 'Chrome', title: 'Previous and next project', covers: ['Turn'],
    note: 'Each link carries the proof ground of the neighboring case study.',
    render: ({ ground }) => {
      const [prev, next] = other[ground];
      return <Turn prev={{ href: '#', no: '01', name: 'A project', ground: prev }} next={{ href: '#', no: '03', name: 'Another project', ground: next }} />;
    },
  },

  // ---- Layout
  {
    group: 'Layout', title: 'Placement', covers: ['Col', 'Page', 'ProseBlock'],
    note: 'Col span places elements on the 12-column grid.',
    render: () => (
      <ProseBlock>
        <Col span="head" as="h2">head</Col>
        <Col span="prose">prose: the reading column.</Col>
        <Col span="margin">margin: a quiet note beside it.</Col>
        <Col span="a">a: the left half.</Col>
        <Col span="b">b: the right half.</Col>
        <Col span="full">full: the whole width.</Col>
      </ProseBlock>
    ),
  },
  {
    group: 'Layout', title: 'Page header', covers: ['PageHeader'], frame: 'bare',
    render: () => (
      <PageHeader kicker="Personal project · Jul 2026 – present" title="A project name" deck="One sentence about what it is and how it was checked.">
        <MetaRow items={[{ label: 'Role', value: 'Everything' }, { label: 'Stack', value: 'Verilog · XSIM' }]} />
      </PageHeader>
    ),
  },
  {
    group: 'Layout', title: 'Section', covers: ['Section'], frame: 'bare',
    render: ({ id }) => (
      <Section id={id('section')} reading="3 entries" title="A section">
        <Prose>The rule, the reading in the margin column and the heading, then the content.</Prose>
      </Section>
    ),
  },
  {
    group: 'Layout', title: 'Dual-Polarity horizon band', covers: ['HorizonBand'], once: true, frame: 'bare',
    note: 'Pure SSR perspective-compressed lines bridging white and obsidian.',
    render: () => (
      <>
        <HorizonBand direction="to-dark" size="compact" />
        <HorizonBand direction="to-light" size="compact" />
      </>
    ),
  },

  // ---- Text
  {
    group: 'Text', title: 'Display and prose voices', covers: ['Kicker', 'Deck', 'H2', 'Prose'],
    render: ({ id }) => (
      <ProseBlock>
        <Kicker span="full">Kicker · context and dates</Kicker>
        <H2 id={id('h2')}>A heading in prose</H2>
        <Deck>The deck: one sentence under a title.</Deck>
        <Prose>{lorem}</Prose>
      </ProseBlock>
    ),
  },
  {
    group: 'Text', title: 'Inline marks', covers: ['Nb', 'Mono', 'Vh', 'Name', 'Status', 'Inline'],
    render: () => (
      <Prose>
        <Name given="Gonzalo" family="Ferrero Martín" />{' · '}
        <Nb>25.175 MHz</Nb>{' · '}<Mono>decode(encode(d)) == d</Mono>{' · '}<Status value="in progress" />{' · '}<Status value="complete" />{' · '}<Status value="design only" />{' · '}
        <Vh>read by screen readers only</Vh>{' · '}
        <Inline html={'inline copy with a <span class="nb">4.0 m</span> quantity and a <a href="#">link</a>'} />
      </Prose>
    ),
  },
  {
    group: 'Text', title: 'Pull quote and margin note', covers: ['PullQuote', 'MarginNote'],
    render: () => (
      <ProseBlock>
        <MarginNote>25.175 MHz pixel clock · 800×525 total</MarginNote>
        <Prose>{lorem}</Prose>
        <PullQuote kicker="verification"><Mono>decode(encode(d)) == d</Mono>, on every symbol.</PullQuote>
      </ProseBlock>
    ),
  },
  {
    group: 'Text', title: 'Metadata row', covers: ['MetaRow'],
    render: () => (
      <MetaRow items={[
        { label: 'Role', value: 'Everything' }, { label: 'Stack', value: 'Verilog · XSIM' },
        { label: 'Board', value: 'PYNQ-Z2' }, { label: 'Status', value: <Status value="in progress" /> },
      ]} />
    ),
  },
  {
    group: 'Text', title: 'Checklist', covers: ['Checklist'],
    render: () => (
      <Checklist items={[
        { state: 'done', text: 'Timing generator' }, { state: 'in progress', text: 'Serializer' },
        { state: 'not built', text: 'Board bring-up' }, { state: 'not finished', text: 'Firmware skeleton' },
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
    group: 'Text', title: 'Log entry body', covers: ['EntryBody'], frame: 'bare',
    render: () => <EntryBody html="<p>A paragraph rendered from Markdown.</p><ul><li>item one</li><li>item two</li></ul>" />,
  },

  // ---- Figure
  {
    group: 'Figure', title: 'Figure with a drawing', covers: ['Figure', 'FigScroll', 'Diagram'],
    render: () => (
      <Figure placement="right" caption="A drawing from real numbers, in the ground's ink.">
        <Diagram viewBox="0 0 800 130" title="A box, an arrow and a hatched box.">{drawing}</Diagram>
      </Figure>
    ),
  },
  {
    group: 'Figure', title: 'Hatch and arrow', covers: ['Hatch', 'ArrowMarker'], once: true,
    render: () => (
      <Figure placement="bleed" caption="Shared pattern and marker definitions.">
        <Diagram viewBox="0 0 800 130" title="Defines the hatch and the arrowhead.">
          <defs><Hatch stroke="s-rule" /><ArrowMarker id="arr-kit" /></defs>
          {drawing}
        </Diagram>
      </Figure>
    ),
  },
  {
    group: 'Figure', title: 'Photograph', covers: ['Photo', 'PhotoFigure'],
    render: ({ root }) => (
      <>
        <PhotoFigure placement="right" src={root + frameFile} width={640} height={480} alt="A 640 by 480 frame with three red ramps." caption="A published image." />
        <Photo src={root + frameFile} width={640} height={480} alt="The same image, bare." />
      </>
    ),
  },
  {
    group: 'Figure', title: 'Timing envelope', covers: ['Envelope', 'EnvelopeLabel', 'ScaleBar'],
    render: ({ root }) => (
      <div className="col-a">
        <Envelope><img src={root + frameFile} width="640" height="480" alt="" /></Envelope>
        <EnvelopeLabel side="bottom">800 × 525</EnvelopeLabel>
        <ScaleBar length={800} marks={[{ at: 0 }, { at: 640, repeat: true }, { at: 800 }]} />
      </div>
    ),
  },

  // ---- Work
  {
    group: 'Work', title: 'Case header & reading depth', covers: ['CaseHeader', 'ReadingDepth', 'DepthBanner', 'DepthFull'], frame: 'bare',
    note: 'Zero-JS Short / Full radio toggle and banner.',
    render: ({ id }) => (
      <>
        <CaseHeader
          kicker="Personal project · Jul 2026 – present"
          name="A project name"
          deck="One sentence about what it is."
          cells={[{ label: 'Role', value: 'Everything' }, { label: 'Stack', value: 'Verilog' }, { label: 'Board', value: 'PYNQ-Z2' }, { label: 'Status', value: <Status value="in progress" /> }]}
        >
          <ReadingDepth id={id('depth')} />
        </CaseHeader>
        <DepthBanner id={id('depth')} summary="Short mode summary." />
        <DepthFull><Prose>Full-mode detail paragraph.</Prose></DepthFull>
      </>
    ),
  },
  {
    group: 'Work', title: 'Case stage, RTL plate, prints & revisions', covers: ['StageBand', 'CodePlate', 'PrintPair', 'RevisionGrid', 'GalleryPlate'], once: true, frame: 'bare',
    render: ({ root }) => (
      <>
        <StageBand label="Sample obsidian stage"><Prose>Proof content on obsidian.</Prose></StageBand>
        <CodePlate title="tmds_encoder.v" meta="Verilog-2001" code="wire use_xnor = (n1_d > 4'd4);" />
        <PrintPair items={[
          { src: root + boardFile, width: 1500, height: 900, alt: 'Board 3/4 view.', label: '3/4 render', spec: '70.9 × 50.4 mm' },
          { src: root + boardFile, width: 1500, height: 900, alt: 'Board top view.', label: 'Top view', spec: '4-layer' },
        ]} />
        <RevisionGrid items={[
          { tag: 'Rev 01', title: 'First pass', body: 'Initial layout.', meta: '2 buttons' },
          { tag: 'Rev 02', title: 'Second pass', body: 'Added wireless.', meta: 'BT + SD' },
          { tag: 'Rev 03', title: 'Third pass', body: 'Zoned 4-layer board.', meta: '579 parts' },
        ]} />
        <GalleryPlate head="Diagram" meta="sample"><Prose>Inside a #F5F5F5 mat.</Prose></GalleryPlate>
      </>
    ),
  },
  {
    group: 'Work', title: 'Work-index row', covers: ['ProjectRow'],
    render: ({ id }) => (
      <ProjectRow
        id={id('row')} no="01" name="A project name" href="#"
        deck="One line about what it is."
        notice={<><Mono>decode(encode(d)) == d</Mono> on every symbol.</>}
        meta={['Verilog · XSIM', 'Jul 2026 – present', <Status key="s" value="in progress" />]}
      />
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
  {
    group: 'Work', title: 'Single-screen gallery CV', covers: ['CvSheet'], once: true, frame: 'bare',
    render: () => (
      <CvSheet
        kicker="Curriculum vitae · December 2026"
        name="Gonzalo Ferrero Martín"
        deck="BSc Electrical Engineering student (TU/e)."
        pdfHref="#"
        contacts={[{ label: 'Email', value: 'test@example.com' }, { label: 'Based', value: 'Eindhoven' }]}
        experienceReading="2026 – 2027"
        experience={[{ date: '2026', role: 'Mentor', text: 'First-year EE mentoring.' }]}
        projectsReading="1 project"
        projects={[{ date: '2026', role: 'HDMI transmitter', href: '#', tag: 'Verilog', text: 'DVI pipeline in XSIM.' }]}
        educationReading="2025 – 2028"
        education={[{ school: 'TU/e', date: '2025 – 28', text: 'BSc EE, 9.58 / 10.' }]}
        skillsReading="HDL, tools"
        skills={[{ label: 'HDL', text: 'Verilog, C, Python' }]}
        parts="PYNQ-Z2 · ESP32-S3R8"
        languagesReading="3 languages"
        languages={[{ label: 'Spoken', text: 'Spanish · English · French' }]}
      />
    ),
  },

  // ---- Home
  {
    group: 'Home', title: 'Stark Gallery hero', covers: ['GalleryHero'], once: true, frame: 'bare',
    render: () => (
      <GalleryHero
        kicker="BSc Electrical Engineering · TU/e"
        line1="Systems engineered"
        line2="end to end."
        lead={lorem}
        primary={{ href: '#work', label: 'Explore work' }}
        secondary={{ href: '#', label: 'HDMI case study' }}
      />
    ),
  },
  {
    group: 'Home', title: 'Obsidian spotlight & gallery chapters', covers: ['ObsidianSpotlight', 'GalleryChapter', 'MuseumPlate', 'SpotlightBoardStage', 'SpecLedger', 'SpecStrip', 'GalleryPair', 'ArchiveIndex'], once: true, frame: 'bare',
    render: ({ id, root }) => (
      <>
        <ObsidianSpotlight
          id={id('spot')}
          practiceKicker="00 / Practice"
          practiceLead="Full-stack hardware and software."
          practiceMuted="Verified vs. still on the bench."
        >
          <GalleryChapter
            kicker="01 · FPGA"
            title="HDMI transmitter"
            desc={lorem}
            specs={[{ label: 'Target', value: 'PYNQ-Z2' }]}
            cta={{ href: '#', label: 'Read case study' }}
            visual={
              <MuseumPlate signalDot head="XSIM" right="640×480" footLeft="25.175 MHz" footRight="proof">
                <Envelope><img src={root + frameFile} width="640" height="480" alt="" /></Envelope>
              </MuseumPlate>
            }
          />
          <GalleryChapter
            wide
            kicker="03 · PCB"
            title="HiFi player"
            desc="Design study only."
            cta={{ href: '#', label: 'Read HiFi study' }}
            visual={
              <SpotlightBoardStage prints={[
                { src: root + boardFile, width: 1500, height: 900, alt: 'Board 3/4.', label: '3/4', spec: '579 parts' },
                { src: root + boardFile, width: 1500, height: 900, alt: 'Board top.', label: 'Top', spec: '4-layer' },
              ]} />
            }
          >
            <SpecStrip items={[{ label: 'Status', value: 'Design study' }, { label: 'Layers', value: '4' }, { label: 'MCU', value: 'ESP32-S3R8' }]} />
          </GalleryChapter>
        </ObsidianSpotlight>
        <GalleryPair
          left={{ kicker: '04', title: 'Rock Your Baby', desc: lorem, body: <SpecLedger items={[{ label: 'Boards', value: '4' }]} />, cta: { href: '#', label: 'Read' } }}
          right={{ kicker: '05', title: 'Daedalus', desc: lorem, body: <SpecLedger items={[{ label: 'Aircraft', value: 'Lapyx 4' }]} />, cta: { href: '#', label: 'Notes' } }}
        />
        <ArchiveIndex
          kicker="06 / Archive"
          title="Smaller builds"
          range="01 — 02"
          items={[{ no: '01', href: '#', name: 'news_brief', stack: 'Python', desc: 'Daily news digest.' }]}
          note={{ label: 'Robotics note', text: 'Benelux Robotics Hackathon note.' }}
        />
      </>
    ),
  },
];

/** All five hydrated islands, each shown on the ground its production page uses. */
export const islandGrounds = {
  TmdsEncoder: 'obsidian',
  BoardViewer: 'white',
  PcbSculpture: 'obsidian',
  SignalRibbon: 'white',
  VenusArena: 'obsidian',
} as const satisfies Record<string, Ground>;
