// Dev-only tweaks bar: a client:only island (components/DevTweaks.astro) that Document.astro renders only under
// `pnpm dev`, so it never reaches dist/. Each control starts at its value in packages/tokens/src/tokens.ts and writes one
// custom property on :root that the stylesheet already reads; "Copy values" gives the settings as CSS; the values belong
// in that file. Settings persist in localStorage for this browser only.
import { useEffect, useState } from 'react';
import { fit, grounds, knobs, motion } from '@portfolio/tokens';

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i]! - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase();

/** Every ground between black or white and its token. matte 1 = the tokens: obsidian stops short of black, and the plate
 *  is set back from the white around it. matte 0 = pure black and pure white, and the plate is gone. */
const groundsAt = (matte: number) => Object.entries(grounds).map(([name, { g, ink }]) => [`--g-${name}`, mix(ink === 'light' ? '#000000' : '#FFFFFF', g, matte)] as const);

/** One slider: a custom property and its unit (or no property: the matte, which writes every ground). */
interface Control { label: string; v?: string; unit?: string; min: number; max: number; step: number; value: number }
const controls: Control[] = [
  { label: 'name size', v: '--k-name', min: 0.6, max: 1.6, step: 0.02, value: +knobs['k-name'] },
  { label: 'name weight', v: '--name-wght', min: 300, max: 700, step: 10, value: +knobs['name-wght'] },
  { label: 'name tracking', v: '--head-track', unit: 'em', min: -0.07, max: 0, step: 0.002, value: parseFloat(fit['head-track']) },
  { label: 'title tracking', v: '--title-track', unit: 'em', min: -0.07, max: 0, step: 0.002, value: parseFloat(fit['title-track']) },
  { label: 'text size', v: '--k-text', min: 0.85, max: 1.25, step: 0.01, value: +knobs['k-text'] },
  { label: 'density', v: '--k-space', min: 0.6, max: 1.5, step: 0.02, value: +knobs['k-space'] },
  { label: 'motion', v: '--k-motion', min: 0, max: 3, step: 0.25, value: +motion['k-motion'] },
  { label: 'matte', min: 0, max: 1, step: 0.05, value: 1 },
];
const defaults = controls.map((c) => String(c.value));
const KEY = 'tweaks-v2'; // the settings are saved by position: a new list of controls takes a new key

function saved() {
  try {
    const s: unknown = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (Array.isArray(s)) return defaults.map((d, k) => (typeof s[k] === 'string' ? s[k] : d));
  } catch { /* storage blocked: start from the defaults */ }
  return defaults;
}

export default function Tweaks() {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(saved);

  const vals: Record<string, string> = {};
  controls.forEach((c, k) => {
    const value = values[k]!;
    if (c.v) vals[c.v] = value + (c.unit ?? '');
    else for (const [name, g] of groundsAt(+value)) vals[name] = g;
  });
  const css = ':root {\n' + Object.entries(vals).map(([k, v]) => `  ${k}: ${v};`).join('\n') + '\n}';

  useEffect(() => {
    const root = document.documentElement;
    for (const [k, v] of Object.entries(vals)) root.style.setProperty(k, v);
    try { localStorage.setItem(KEY, JSON.stringify(values)); } catch { /* storage blocked: the settings last for this visit */ }
  });

  return (
    <aside className="tw" aria-label="Design tweaks (development only)">
      <style>{`
  .tw { position: fixed; left: 12px; bottom: 12px; z-index: 100; font: 12px/1.3 ui-monospace, Consolas, monospace; color: #111; color-scheme: light; }
  .tw__toggle { font: inherit; background: #fff; color: #111; border: 1px solid #111; padding: 6px 10px; cursor: pointer; }
  .tw__panel { margin-top: 6px; background: #fff; border: 1px solid #111; padding: 10px; width: 300px; display: grid; gap: 6px; }
  .tw__panel[hidden] { display: none; }
  .tw label { display: grid; grid-template-columns: 8.4em 1fr 3.6em; align-items: center; gap: 6px; }
  .tw input[type="range"] { width: 100%; }
  .tw output { text-align: right; }
  .tw__row { margin: 4px 0 0; display: flex; gap: 6px; }
  .tw button { font: inherit; background: #fff; color: #111; border: 1px solid #111; padding: 4px 8px; cursor: pointer; }
  .tw textarea { font: 11px/1.3 ui-monospace, Consolas, monospace; width: 100%; resize: vertical; }
`}</style>
      <button className="tw__toggle" type="button" aria-expanded={open} aria-controls="tw-panel" onClick={() => setOpen(!open)}>tweaks</button>
      <div className="tw__panel" id="tw-panel" hidden={!open}>
        {controls.map((c, k) => (
          <label key={c.label}>{c.label} <input type="range" min={c.min} max={c.max} step={c.step} value={values[k]} onChange={(e) => { const v = e.currentTarget.value; setValues((vs) => vs.map((x, i) => (i === k ? v : x))); }} /><output>{values[k]}</output></label>
        ))}
        <p className="tw__row">
          <button type="button" onClick={() => setValues(defaults)}>Reset</button>{' '}
          <button type="button" onClick={(e) => { const t = e.currentTarget.closest('.tw')?.querySelector('textarea'); t?.select(); navigator.clipboard?.writeText(css).catch(() => {}); }}>Copy values</button>
        </p>
        <textarea readOnly rows={4} aria-label="Current values as CSS" value={css} />
      </div>
    </aside>
  );
}
