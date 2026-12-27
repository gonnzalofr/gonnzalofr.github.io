// The derived strings and factual integrity invariants across @portfolio/content.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { builds, curriculum, cv, person, project, projects, roboticsHackathon, team } from '../src/index.ts';
import * as v from '../src/views.ts';

test('home and footer study lines', () => {
  assert.equal(v.homeKicker, '<span class="nb">Gonzalo Ferrero Martín</span> · Eindhoven');
  assert.equal(v.footerStudy, 'BSc EE · TU/e · <span class="nb">2025 – 28</span>');
  assert.equal(v.revised, 'December 2026');
});

test('intro facts: roles are Now or Next by their dates', () => {
  const f = v.introFacts();
  assert.deepEqual(f.map((x) => x.label), ['Study', 'Team', 'Now', 'Next', 'Languages', 'Work auth', 'Schooling']);
  assert.equal(f[1]!.value, '<a href="~/notes.html#daedalus">Student Team Daedalus</a> · <span class="nb">Jan – 14 Oct 2026</span>');
  assert.equal(f[3]!.value, 'Student Assistant &amp; Course Reviewer, Communication 1 · <span class="nb">Apr – Jul 2027</span>');
});

test('project lines', () => {
  assert.equal(v.chapterKicker(project('rock-your-baby')), '04 · C · <span class="nc">libpynq</span> · complete');
  assert.equal(v.chapterKicker(project('hdmi-dvi-transmitter')), '01 · Verilog · XSIM · PYNQ-Z2 · <span class="status">in progress</span>');
  assert.deepEqual(v.chapterFacts(project('rock-your-baby')).at(-1), { label: 'Dates', value: '<span class="nc">TU/e</span> 5EWC0 · <span class="nb">2025 – 26</span>' });
  assert.deepEqual(v.chapterFacts(project('hdmi-dvi-transmitter')).at(-1), { label: 'Dates', value: '<span class="nb">Jul 2026 – present</span>' });
  assert.equal(v.rowWhen(project('venus-rover')), 'TU/e 5EID0 · 2026');
  assert.equal(v.caseKicker(project('venus-rover')), '<span class="nb"><span class="nc">TU/e</span> 5EID0</span> · <span class="nb">Group 10</span> · 2026');
  assert.equal(v.caseKicker(project('hifi-player')), '<span class="nb">Personal design study</span> · <span class="nb">May – Oct 2026</span>');
});

// the counts follow from the data, so these tests state the format and take the numbers from it: adding a project
// (docs/add-a-project.md) must not mean editing them
test('counts', () => {
  const n = projects.length;
  const running = projects.filter((p) => p.status === 'in progress').length;
  const b = builds.length;
  const bRunning = builds.filter((x) => x.status === 'in progress').length;
  assert.equal(v.counts.buildsInProgress, 0);
  assert.equal(v.workKicker, `<span class="nb">${n} case studies</span> · <span class="nb">${b} smaller builds</span> · <span class="nb">2025 – present</span>`);
  assert.equal(v.projectsReading, running > 0 ? `${n} projects · ${running} in progress` : `${n} projects`);
  assert.equal(v.buildsReading, bRunning > 0 ? `${b} builds · ${bRunning} in progress` : `${b} builds`);
});

test('the home page numbers the team and the smaller builds after the projects', () => {
  assert.equal(v.teamKicker, `${v.chapterNo(projects.length + 1)} · <span class="nb">Student team</span> · <span class="nb">Jan – 14 Oct 2026</span>`);
  assert.equal(v.archiveNo, v.chapterNo(projects.length + 2));
  assert.equal(v.archiveRange, `<span class="nb">01 – ${v.chapterNo(builds.length)}</span>`);
});

test('prev/next wraps around in case-study order', () => {
  const first = projects[0]!;
  const last = projects.at(-1)!;
  assert.deepEqual(v.turn(first.slug).prev, last);
  assert.deepEqual(v.turn(last.slug).next, first);
  assert.deepEqual(v.turn('venus-rover'), { prev: project('hdmi-dvi-transmitter'), next: project('hifi-player') });
});

test('projects are numbered 01… in order, with unique slugs', () => {
  assert.deepEqual(projects.map((p) => p.no), projects.map((_, i) => String(i + 1).padStart(2, '0')));
  assert.equal(new Set(projects.map((p) => p.slug)).size, projects.length);
  assert.equal(new Set(builds.map((b) => b.id)).size, builds.length);
});

test('curriculum credits', () => {
  assert.deepEqual(curriculum.map(v.yearLine), ['completed · 60 ECTS', 'in progress · 65 ECTS planned', 'planned · 50 ECTS']);
});

test('CV dates and readings', () => {
  assert.equal(v.cvDate(cv.experience[2]!), 'Jan 2026 – <span class="nb">14 Oct 2026</span>');
  assert.equal(v.cvDate(cv.experience[3]!), 'Dec 2026');
  assert.equal(v.cvDate({ dates: project('hifi-player').dates }), 'May 2026 – Oct 2026');
  assert.equal(v.educationReading, '<span class="nb">2023 – 2028</span> · 3 schools');
  assert.equal(v.cvProjectsReading, '4 projects · <span class="nb">2025 – present</span>');
  assert.equal(v.experienceReading, '<span class="nb">2026 – 2027</span>');
  assert.equal(v.cvKicker, 'Curriculum vitae · December 2026');
});

test('privacy and exclusion invariants: zero forbidden projects or phone numbers', () => {
  const derivedViews = {
    homeKicker: v.homeKicker,
    footerStudy: v.footerStudy,
    revised: v.revised,
    introFacts: v.introFacts(),
    workKicker: v.workKicker,
    notFoundAllWork: v.notFoundAllWork,
    projectsReading: v.projectsReading,
    buildsReading: v.buildsReading,
    teamKicker: v.teamKicker,
    roboticsWhen: v.roboticsWhen,
    teamReading: v.teamReading,
    curriculumReading: v.curriculumReading,
    cvKicker: v.cvKicker,
    educationReading: v.educationReading,
    cvProjectsReading: v.cvProjectsReading,
    experienceReading: v.experienceReading,
    projectLines: projects.map((p) => ({
      chapterKicker: v.chapterKicker(p),
      chapterFacts: v.chapterFacts(p),
      rowWhen: v.rowWhen(p),
      caseKicker: v.caseKicker(p),
      caseStatus: v.caseStatus(p),
      caseTitle: v.caseTitle(p),
    })),
    buildLines: builds.map((b) => v.buildKicker(b)),
  };
  const serialized = JSON.stringify({ person, projects, builds, roboticsHackathon, team, cv, curriculum, derivedViews });

  assert.doesNotMatch(serialized, /castalia|vitruvian|hackatum/i, 'forbidden project names must never appear');
  assert.doesNotMatch(serialized, /\+31\s?6|\+1\s?646|\+34\s?6|\btel:/i, 'no personal phone numbers in content');
  assert.doesNotMatch(serialized, /passionate|innovative|cutting-edge|leverag|seamless|\bdelve|\bjourney\b/i, 'no hype vocabulary');
});

test('factual accuracy invariants across projects, builds, and positioning', () => {
  // Broader builder positioning
  for (const area of [/hardware/i, /FPGA/i, /embedded systems/i, /robotics/i, /\bAI\b/, /software/i]) {
    assert.match(person.contact, area);
  }

  // HDMI / DVI transmitter: serializer accurately scoped as port-list stub in progress
  const hdmi = project('hdmi-dvi-transmitter');
  assert.match(hdmi.band.line, /10:1 serializer is a port-list stub in progress/i);
  assert.doesNotMatch(JSON.stringify(hdmi), /drives a monitor/i);

  // HiFi Player: matte-black unmanufactured design study, zero completed firmware or C stack claims, Rev 3 CAD details
  const hifi = project('hifi-player');
  assert.equal(hifi.status, 'design only');
  for (const stack of [hifi.band.stack, hifi.row.stack, hifi.case.stack, hifi.notFound.stack]) {
    assert.doesNotMatch(stack, /(?:^|·\s*)C(?:\s*·|$)/, `HiFi stack must not list C as built: ${stack}`);
    assert.doesNotMatch(stack, /\bfirmware\b/i, `HiFi stack must not claim firmware: ${stack}`);
  }
  assert.doesNotMatch(hifi.row.deck, /\bfirmware\b/i);
  for (const copy of [hifi.description, hifi.band.line, hifi.row.notice, hifi.case.deck, hifi.case.statusNote, hifi.cv.text]) {
    assert.match(copy, /never manufactured/i);
    assert.match(copy, /firmware (?:left as a )?skeleton only/i);
  }
  for (const cadCopy of [hifi.band.line, hifi.row.deck, hifi.case.deck, hifi.cv.text]) {
    assert.match(cadCopy, /matte-black/i);
    assert.match(cadCopy, /underside microSD/i);
    assert.match(cadCopy, /four electrolytic capacitors/i);
  }

  // Venus Rover: confirms robotv3 6-read burst vote and credits Group 10 teammates for VL53L0X & TCS3200 libraries
  const venus = project('venus-rover');
  assert.match(venus.band.line, /robotv3/);
  assert.match(venus.band.line, /two of six ToF reads agreed within .*5 cm/i);
  assert.match(venus.row.notice, /robotv3/);
  assert.match(venus.row.notice, /6-read ToF burst vote.*≥2 of 6 within 5 cm/i);
  assert.match(venus.case.role, /main\.c/i);
  assert.match(venus.case.role, /Group 10/i);
  assert.match(venus.case.role, /VL53L0X/i);
  assert.match(venus.case.role, /TCS3200/i);
  assert.match(venus.cv.text, /robotv3/);
  assert.match(venus.cv.text, /Eight-contributor/i);
  assert.match(venus.cv.text, /Group 10 teammates wrote the VL53L0X distance and TCS3200 color sensor libraries/i);
  assert.match(venus.cv.text, /Python MQTT relay, logger, and live map/i);

  // Student Team Daedalus: accurate Jan–14 Oct 2026 dates, personal board unnamed
  assert.deepEqual(team.dates, { from: '2026-01', to: '2026-10-14' });

  // Smaller builds: i2c reclassified to design only (paused stub), news_brief added
  const i2c = builds.find((b) => b.id === 'i2c');
  assert.ok(i2c);
  assert.equal(i2c.status, 'design only');
  assert.match(i2c.body, /interface stub only/i);
  assert.match(i2c.body, /paused/i);
  const newsBrief = builds.find((b) => b.id === 'news-brief');
  assert.ok(newsBrief);
  assert.ok(newsBrief.tags.includes('Python'));
  assert.match(newsBrief.body, /news_brief/);

  // Benelux Robotics Hackathon: modest note only, NEVER in projects, no placing or arm ownership claims
  for (const p of projects) {
    assert.doesNotMatch(JSON.stringify(p), /benelux/i, 'Benelux must never be a flagship project');
  }
  const beneluxCv = cv.experience.find((e) => /Benelux Robotics Hackathon/i.test(e.role));
  assert.ok(beneluxCv, 'Benelux Robotics Hackathon should appear as a concise CV experience entry');
  const beneluxAll = JSON.stringify({ roboticsHackathon, beneluxCv });
  assert.match(beneluxAll, /team of four/i);
  assert.match(beneluxAll, /0\.30–0\.65 mm/);
  assert.match(beneluxAll, /simulation only/i);
  assert.doesNotMatch(beneluxAll, /\b(won|placed|first place|second place|third place|prize|award|my arm|owned the arm)\b/i);
});
