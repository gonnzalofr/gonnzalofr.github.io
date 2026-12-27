// Single-screen Swiss 2-column gallery CV (target ~1.25 screens on 1440x900; prints onto exactly 1 A4 page).
// Zero inline onclick: `[data-print]` is progressively enhanced by apps/web/src/scripts/site.js.
import type { ReactNode } from 'react';
import { HorizonBand } from '../layout/HorizonBand.tsx';

export interface CvContactCell {
  label: string;
  value: ReactNode;
}

export interface CvEntryItem {
  date: ReactNode;
  role: ReactNode;
  href?: string;
  tag?: ReactNode;
  text: ReactNode;
}

export interface CvEduItem {
  school: ReactNode;
  date: ReactNode;
  text: ReactNode;
}

export interface CvKvItem {
  label: ReactNode;
  text: ReactNode;
}

export function CvSheet({
  kicker,
  name,
  deck,
  pdfHref,
  contacts,
  experience,
  experienceReading,
  projects,
  projectsReading,
  education,
  educationReading,
  skills,
  skillsReading,
  parts,
  languages,
  languagesReading,
}: {
  kicker: ReactNode;
  name: ReactNode;
  deck: ReactNode;
  pdfHref: string;
  contacts: CvContactCell[];
  experience: CvEntryItem[];
  experienceReading: ReactNode;
  projects: CvEntryItem[];
  projectsReading: ReactNode;
  education: CvEduItem[];
  educationReading: ReactNode;
  skills: CvKvItem[];
  skillsReading: ReactNode;
  parts: string;
  languages: CvKvItem[];
  languagesReading: ReactNode;
}) {
  return (
    <div className="cv">
      <header className="cv__hero">
        <div className="wrap cv__masthead">
          <div className="cv__mgrid">
            <div>
              <p className="kicker cv__kicker">{kicker}</p>
              <h1 className="cv__name">{name}</h1>
              <p className="cv__sub">{deck}</p>
            </div>
            <div className="cv__cbox">
              <div className="cv__actions">
                <a className="btn-solid btn-sm" href={pdfHref}>Download A4 PDF</a>
                <button className="btn-outline btn-sm cv__print-btn" type="button" data-print="">Print A4</button>
              </div>
              <dl className="cv__cgrid">
                {contacts.map((c, i) => (
                  <div className="cv__citem" key={i}>
                    <dt className="cv__ck">{c.label}</dt>
                    <dd className="cv__cv">{c.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
        <HorizonBand direction="to-dark" size="whisper" />
      </header>

      <div className="wrap cv__sheet">
        <div className="cv__cols">
          <div className="cv__main">
            <section className="cv__sec" id="experience">
              <div className="cv__shead">
                <h2 className="cv__stitle">Experience</h2>
                <span className="cv__stag">{experienceReading}</span>
              </div>
              <ul className="cv__list">
                {experience.map((e, i) => (
                  <li className="cv__entry" key={i}>
                    <span className="cv__date">{e.date}</span>
                    <div>
                      <h3 className="cv__role">
                        {e.href ? <a href={e.href}>{e.role}</a> : e.role}
                        {e.tag && <span className="cv__meta">{e.tag}</span>}
                      </h3>
                      <p className="cv__text">{e.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="cv__sec" id="projects">
              <div className="cv__shead">
                <h2 className="cv__stitle">Selected Builds</h2>
                <span className="cv__stag">{projectsReading}</span>
              </div>
              <ul className="cv__list">
                {projects.map((p, i) => (
                  <li className="cv__entry" key={i}>
                    <span className="cv__date">{p.date}</span>
                    <div>
                      <h3 className="cv__role">
                        {p.href ? <a href={p.href}>{p.role}</a> : p.role}
                        {p.tag && <span className="cv__meta">{p.tag}</span>}
                      </h3>
                      <p className="cv__text">{p.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="cv__aside">
            <section className="cv__sec" id="education">
              <div className="cv__shead">
                <h2 className="cv__stitle">Education</h2>
                <span className="cv__stag">{educationReading}</span>
              </div>
              <ul className="cv__list">
                {education.map((ed, i) => (
                  <li className="cv__edu" key={i}>
                    <div className="cv__edutop">
                      <h3 className="cv__school">{ed.school}</h3>
                      <span className="cv__edudate">{ed.date}</span>
                    </div>
                    <p className="cv__text">{ed.text}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="cv__sec" id="skills">
              <div className="cv__shead">
                <h2 className="cv__stitle">Technical Stack</h2>
                <span className="cv__stag">{skillsReading}</span>
              </div>
              <ul className="cv__kv">
                {skills.map((s, i) => (
                  <li key={i}>
                    <span className="cv__kvk">{s.label}</span>
                    <span className="cv__kvv">{s.text}</span>
                  </li>
                ))}
                <li>
                  <span className="cv__kvk">Silicon &amp; Peripherals</span>
                  <span className="cv__kvv cv__kvv--dim">{parts}</span>
                </li>
              </ul>
            </section>

            <section className="cv__sec" id="languages">
              <div className="cv__shead">
                <h2 className="cv__stitle">Languages &amp; Mobility</h2>
                <span className="cv__stag">{languagesReading}</span>
              </div>
              <ul className="cv__kv">
                {languages.map((l, i) => (
                  <li key={i}>
                    <span className="cv__kvk">{l.label}</span>
                    <span className="cv__kvv">{l.text}</span>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
