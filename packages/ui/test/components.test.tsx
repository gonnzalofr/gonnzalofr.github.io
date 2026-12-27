import { describe, expect, test } from 'vitest';
import { SiteHeader } from '../src/chrome/SiteHeader.tsx';
import { Turn } from '../src/chrome/Turn.tsx';
import { Section } from '../src/layout/Section.tsx';
import { Col } from '../src/layout/Col.tsx';
import { Checklist, MetaCells } from '../src/text/Lists.tsx';
import { Status } from '../src/text/Marks.tsx';
import { Curriculum } from '../src/work/Curriculum.tsx';
import { html } from './render.tsx';

const cases = [{ label: 'HDMI', path: 'work/hdmi-dvi-transmitter.html' }, { label: 'Venus', path: 'work/venus-rover.html' }];

describe('SiteHeader', () => {
  test('marks the current page, and a case study as inside Work when it has no link of its own', () => {
    const cv = html(<SiteHeader ground="obsidian" current="cv" cases={cases} hasLog={false} />);
    expect(cv).toContain('<header class="head" data-ground="obsidian">');
    expect(cv).toContain('<a href="../cv.html" aria-current="page">CV</a>');
    expect(cv).not.toContain('Log');

    const work = html(<SiteHeader ground="obsidian" current="work-case" cases={cases} hasLog={false} />);
    expect(work).toContain('<a href="../work/index.html" aria-current="true">Work</a>');

    const named = html(<SiteHeader ground="obsidian" current="work-case" cases={[{ ...cases[0]!, current: true }, cases[1]!]} hasLog={false} />);
    expect(named).toContain('<a href="../work/hdmi-dvi-transmitter.html" aria-current="page">HDMI</a>');
    expect(named).toContain('<a href="../work/index.html">Work</a>');
  });

  test('links Log once an entry is published; an entry is inside Log', () => {
    expect(html(<SiteHeader ground="white" current="log" cases={cases} entry hasLog />))
      .toContain('<a href="../log/index.html" aria-current="true">Log</a>');
  });
});

describe('Section', () => {
  test('a titled section has the rail, the reading and the heading', () => {
    expect(html(<Section id="skills" no="01" reading="3 rows · checked" title="Skills"><p>x</p></Section>))
      .toBe('<section class="page sec" id="skills" aria-labelledby="skills-h"><div class="sec__rail col-rail"><p class="kicker">01</p><p class="sec__reading"><span class="nb">3 rows</span>\u00a0· <span class="nb">checked</span></p></div><h2 class="sec__title col-main" id="skills-h">Skills</h2><p>x</p></section>');
  });
  test('an untitled one is only the band', () => {
    expect(html(<Section><p>x</p></Section>)).toBe('<section class="page sec"><p>x</p></section>');
  });
});

test('Col places by span only, as div or p', () => {
  expect(html(<Col span="prose">PDF</Col>)).toBe('<div class="col-prose">PDF</div>');
  expect(html(<Col as="p" span="rail" id="note">Note</Col>)).toBe('<p class="col-rail" id="note">Note</p>');
});

test('Checklist ticks only what is done, and says every state in words', () => {
  const out = html(<Checklist items={[{ state: 'done', text: 'timing' }, { state: 'in progress', text: 'serializer' }]} />);
  expect(out.match(/<path /g)).toHaveLength(1);
  expect(out).toContain('<span>serializer</span><span class="check__state is-open">');
  expect(out).toContain('in progress</span>');
});

test('Status: words, with the open square only while in progress', () => {
  expect(html(<Status value="in progress" />)).toBe('<span class="status">in progress</span>');
  expect(html(<Status value="complete" />)).toBe('complete');
});

test('MetaCells: one pair per item', () => {
  expect(html(<MetaCells items={[{ label: 'Role', value: 'All' }]} />)).toBe('<dl class="meta"><div><dt>Role</dt><dd>All</dd></div></dl>');
});

test('Turn: links the previous and next projects', () => {
  const out = html(<Turn prev={{ href: 'a.html', no: '01', name: 'A' }} next={{ href: 'b.html', no: '03', name: 'B' }} />);
  expect(out).toContain('<a href="a.html" rel="prev"><p class="kicker"><span aria-hidden="true">←</span> Previous · 01</p><span class="turn__name">A</span></a>');
  expect(out).toContain('<a href="b.html" rel="next"><p class="kicker">Next · 03 <span aria-hidden="true">→</span></p><span class="turn__name">B</span></a>');
});

test('Curriculum: credits read as "5 ECTS", continued courses have none', () => {
  const out = html(<Curriculum years={[{ n: 1, dates: '2025 – 26', line: 'complete · 60 ECTS', quartiles: [{ state: 'complete', courses: [
    { code: '5EWC0', name: 'Challenge', type: 'core', ects: 5 }, { code: '5EWC0', name: 'Challenge', type: 'continued' },
  ] }] }]} />);
  expect(out).toContain('<span class="cur__ects">5<span class="vh"> ECTS</span></span>');
  expect(out).toContain('<span class="cur__type">continued</span></span><span class="cur__ects"></span>');
});
