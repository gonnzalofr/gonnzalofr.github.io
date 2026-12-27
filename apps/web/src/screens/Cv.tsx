// Single-screen 2-column Stark Gallery White CV (~1.25 screens desktop) that prints cleanly onto 1 A4 page.
// Regenerate public/assets/Gonzalo-Ferrero-Martin-CV.pdf whenever content here changes.
import { Fragment } from 'react';
import { CvSheet, Inline, Name } from '@portfolio/ui';
import { cv, person, views } from '@portfolio/content';
import { screen } from './screen';

function Cv() {
  return (
    <main id="main">
      <CvSheet
        kicker={`${views.cvKicker} · ${person.based}`}
        name={<Name {...person.name} />}
        deck="BSc Electrical Engineering student (TU/e) — hardware, FPGA/Verilog, embedded systems, robotics, AI, and software."
        pdfHref={person.cvPdf.path}
        contacts={[
          { label: 'Email', value: <a href={`mailto:${person.email}`}>{person.email}</a> },
          {
            label: 'Portfolio & Code',
            value: (
              <>
                <a href={person.site.url}>{person.site.label}</a>
                {person.links.map((l) => (
                  <Fragment key={l.href}>
                    {' · '}
                    <a href={l.href} rel="noopener">{l.label.includes('github') ? 'GitHub' : 'LinkedIn'}</a>
                  </Fragment>
                ))}
              </>
            ),
          },
          { label: 'Based', value: `${person.city}, Netherlands` },
          { label: 'Work Auth', value: 'EU citizen (ES/FR) · US auth through 2028' },
        ]}
        experienceReading={<Inline html={views.experienceReading} />}
        experience={cv.experience.map((e) => ({
          date: <Inline html={views.cvDate(e)} />,
          role: <Inline html={e.role} />,
          text: <Inline html={e.text} />,
        }))}
        projectsReading={<Inline html={views.cvProjectsReading} />}
        projects={views.cvProjects.map((p) => ({
          date: <Inline html={views.cvDate({ dates: p.dates })} />,
          role: p.name,
          href: `work/${p.slug}.html`,
          tag: `${p.notFound.stack} · ${p.status}`,
          text: <Inline html={p.cv.text} />,
        }))}
        educationReading={<Inline html={views.educationReading} />}
        education={cv.education.map((ed) => ({
          school: <Inline html={ed.role} />,
          date: <Inline html={views.cvDate(ed)} />,
          text: <Inline html={ed.text} />,
        }))}
        skillsReading={cv.skills.reading}
        skills={cv.skills.rows.map((r) => ({ label: <Inline html={r.label} />, text: <Inline html={r.text} /> }))}
        parts={cv.skills.parts}
        languagesReading={cv.languages.reading}
        languages={cv.languages.rows.map((r) => ({ label: <Inline html={r.label} />, text: <Inline html={r.text} /> }))}
      />
    </main>
  );
}

export default screen(Cv);
