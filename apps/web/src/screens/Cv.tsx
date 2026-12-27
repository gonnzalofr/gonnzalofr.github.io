// The CV: a compact first act, then one sheet in two columns; printed, the same page is one A4 sheet
// (packages/ui/src/global/print.css). public/assets/Gonzalo-Ferrero-Martin-CV.pdf is printed from it with headless
// Chromium after a build; print it again whenever the CV's content or its styles change (README.md).
import { Fragment } from 'react';
import { Button, CvBlock, CvEntries, CvHead, CvRows, CvSheet, Inline, Name, PrintButton } from '@portfolio/ui';
import { cv, person, views, type CvEntry } from '@portfolio/content';
import { screen } from './screen';

const entries = (es: Pick<CvEntry, 'dates' | 'role' | 'text'>[]) =>
  es.map((e) => ({ date: <Inline html={views.cvDate(e)} />, role: <Inline html={e.role} />, text: <Inline html={e.text} /> }));
const rows = (rs: { label: string; text: string }[]) => rs.map((r) => ({ label: <Inline html={r.label} />, text: <Inline html={r.text} /> }));

function Cv() {
  return (
    <main id="main">
      <CvHead
        kicker={views.cvKicker}
        name={<Name {...person.name} />}
        deck="Electrical Engineering student: hardware and software."
        cells={[
          { label: 'Email', value: <a href={`mailto:${person.email}`}>{person.email}</a> },
          { label: 'Portfolio', value: <a href={person.site.url}>{person.site.label}</a> },
          { label: 'Links', value: person.links.map((l, i) => <Fragment key={l.href}>{i > 0 && <br />}<a href={l.href} rel="noopener">{l.label}</a></Fragment>) },
          { label: 'Based', value: person.based },
        ]}
        actions={<><Button solid href={person.cvPdf.path}>Download A4 PDF</Button><PrintButton>Print this page</PrintButton></>}
      />

      <CvSheet
        main={
          <>
            <CvBlock id="experience" title="Experience" reading={<Inline html={views.experienceReading} />}>
              <CvEntries entries={entries(cv.experience)} />
            </CvBlock>
            <CvBlock id="projects" title="Projects" reading={<Inline html={views.cvProjectsReading} />}>
              {/* each project's CV entry, dated by the project's own dates */}
              <CvEntries entries={entries(views.cvProjects.map((p) => ({ dates: p.dates, role: p.cv.role, text: p.cv.text })))} />
            </CvBlock>
          </>
        }
        side={
          <>
            <CvBlock id="education" title="Education" reading={<Inline html={views.educationReading} />}>
              <CvEntries entries={entries(cv.education)} />
            </CvBlock>
            <CvBlock id="skills" title="Skills" reading={cv.skills.reading}>
              <CvRows rows={rows([...cv.skills.rows, { label: 'Parts', text: views.cvParts }])} />
            </CvBlock>
            <CvBlock id="languages" title="Languages" reading={cv.languages.reading}>
              <CvRows rows={rows(cv.languages.rows)} />
            </CvBlock>
          </>
        }
      />
    </main>
  );
}

export default screen(Cv);
