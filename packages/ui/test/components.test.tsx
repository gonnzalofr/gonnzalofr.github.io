import { describe, expect, test } from 'vitest';
import { SiteHeader } from '../src/chrome/SiteHeader.tsx';
import { Turn } from '../src/chrome/Turn.tsx';
import { HorizonBand } from '../src/layout/HorizonBand.tsx';
import { Section } from '../src/layout/Section.tsx';
import { Col } from '../src/layout/Col.tsx';
import { Checklist, MetaRow } from '../src/text/Lists.tsx';
import { Status } from '../src/text/Marks.tsx';
import { Curriculum } from '../src/work/Curriculum.tsx';
import { ReadingDepth } from '../src/work/ReadingDepth.tsx';
import { html } from './render.tsx';

describe('SiteHeader', () => {
  test('marks the current page, direct case studies, and other cases inside Work', () => {
    expect(html(<SiteHeader current="cv" hasLog={false} />)).toContain('<a href="../cv.html" aria-current="page">CV</a>');
    const hdmi = html(<SiteHeader current="work-case" slug="hdmi-dvi-transmitter" hasLog={false} />);
    expect(hdmi).toContain('<a href="hdmi-dvi-transmitter.html" aria-current="page">HDMI</a>');
    expect(hdmi).not.toContain('Log');
    const ryb = html(<SiteHeader current="work-case" slug="rock-your-baby" hasLog={false} />);
    expect(ryb).toContain('<a href="index.html" aria-current="true">Work</a>');
  });

  test('links Log once an entry is published; an entry is inside Log', () => {
    expect(html(<SiteHeader current="log" entry hasLog />)).toContain('<a href="../log/index.html" aria-current="true">Log</a>');
  });
});

describe('Section', () => {
  test('a titled section has the rule, the reading and the heading', () => {
    expect(html(<Section id="skills" reading="3 rows" title="Skills"><p>x</p></Section>))
      .toBe('<section class="page sec" id="skills"><hr class="sec__rule col-full"/><p class="sec__reading col-margin">3 rows</p><h2 class="col-head">Skills</h2><p>x</p></section>');
  });
  test('an untitled one is only the band', () => {
    expect(html(<Section><p>x</p></Section>)).toBe('<section class="page sec"><p>x</p></section>');
  });
});

test('Col places by span only, with a listed hook after it', () => {
  expect(html(<Col span="prose" hook="cv__pdf">PDF</Col>)).toBe('<p class="col-prose cv__pdf">PDF</p>');
});

test('Checklist ticks only what is done, and says every state in words', () => {
  const out = html(<Checklist items={[{ state: 'done', text: 'timing' }, { state: 'in progress', text: 'serializer' }]} />);
  expect(out.match(/<path /g)).toHaveLength(1);
  expect(out).toContain('<span class="check__state">in progress</span>serializer');
});

test('Status: words, with the open square only while in progress', () => {
  expect(html(<Status value="in progress" />)).toBe('<span class="status">in progress</span>');
  expect(html(<Status value="complete" />)).toBe('complete');
});

test('MetaRow: one cell per item', () => {
  expect(html(<MetaRow items={[{ label: 'Role', value: 'All' }]} />)).toBe('<dl class="meta col-full"><div class="meta__cell"><dt>Role</dt><dd>All</dd></div></dl>');
});

test('Turn: the neighbors on their grounds', () => {
  const out = html(<Turn prev={{ href: 'a.html', no: '01', name: 'A', ground: 'obsidian' }} next={{ href: 'b.html', no: '03', name: 'B', ground: 'white' }} />);
  expect(out).toContain('<a data-ground="obsidian" href="a.html" rel="prev"><span class="mono">01</span> <span aria-hidden="true">←</span> A</a>');
  expect(out).toContain('<a data-ground="white" class="turn__next" href="b.html" rel="next"><span class="mono">03</span> B <span aria-hidden="true">→</span></a>');
});

test('HorizonBand renders decorative perspective lines without JS', () => {
  const out = html(<HorizonBand direction="to-dark" size="compact" />);
  expect(out).toContain('aria-hidden="true"');
  expect(out.match(/<line /g)).toHaveLength(18);
});

test('ReadingDepth defaults to Full checked with zero JS', () => {
  const out = html(<ReadingDepth />);
  expect(out).toContain('id="depth-short"');
  expect(out).toContain('id="depth-full" name="depth" checked="" value="full"');
});

test('Curriculum: credits read as "5 ECTS", continued courses have none', () => {
  const out = html(<Curriculum years={[{ n: 1, dates: '2025 – 26', line: 'complete · 60 ECTS', quartiles: [{ state: 'complete', courses: [
    { code: '5EWC0', name: 'Challenge', type: 'core', ects: 5 }, { code: '5EWC0', name: 'Challenge', type: 'continued' },
  ] }] }]} />);
  expect(out).toContain('<span class="cur__ects">5<span class="vh"> ECTS</span></span>');
  expect(out).toContain('<span class="cur__type">continued</span></span><span class="cur__ects"></span>');
});
