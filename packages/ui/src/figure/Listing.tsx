// Source code on obsidian: a bar with the file it comes from, then one or two panes side by side. The code is shown as it is
// in the file; comments step back into the dim ink, and nothing else is colored.
import type { ReactNode } from 'react';

/** The code in runs of plain text and `//` comments. */
const runs = (code: string) => code.split(/(\/\/[^\n]*)/);

export function Listing({ file, note, panes, caption }: {
  file: string;
  note: ReactNode;
  /** `id` names the pane for its label: unique on the page. */
  panes: { id: string; label: ReactNode; code: string }[];
  caption: ReactNode;
}) {
  return (
    <figure className="listing fig--bleed" data-ground="obsidian">
      <p className="listing__bar"><b>{file}</b><span>{note}</span></p>
      <div className="listing__panes">
        {panes.map((p) => (
          <div className="listing__pane" key={p.id}>
            <p className="kicker" id={p.id}>{p.label}</p>
            <pre tabIndex={0} role="group" aria-labelledby={p.id}><code>{runs(p.code).map((r, i) => (i % 2 ? <span key={i} className="listing__note">{r}</span> : r))}</code></pre>
          </div>
        ))}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
