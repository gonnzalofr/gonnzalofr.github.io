// How much of a case study to read. Two radio buttons and one CSS rule (case.css): choosing Short hides everything wrapped
// in <Full>. There is no script, so it works without JavaScript; without :has() the switch is not shown and the page is whole.
// A case study has one switch: the ids are fixed.
import type { ReactNode } from 'react';

export function ReadingDepth() {
  return (
    <fieldset className="depth">
      <legend className="vh">Reading depth</legend>
      <span className="depth__label" aria-hidden="true">Reading depth</span>
      <span className="depth__seg">
        <label><input type="radio" name="depth" id="depth-short" />Short</label>
        <label><input type="radio" name="depth" id="depth-full" defaultChecked />Full</label>
      </span>
    </fieldset>
  );
}

/** What only the full reading has. It leaves no box of its own, so its children keep their places on the page's grid. */
export function Full({ children }: { children: ReactNode }) {
  return <div className="depth-full">{children}</div>;
}

/** Said at the top of the short reading, with a way back to the full one. */
export function DepthNote({ children }: { children: ReactNode }) {
  return <p className="depth-note">{children} <label htmlFor="depth-full">Read the full version</label></p>;
}
