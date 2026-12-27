// Writes tokens.ts as CSS: the custom properties on :root, one rule per ground, and what follows from a ground: the colors
// mixed from its own, the scroll bars, the canvas behind the page, and what it turns into on paper.
import { contrast } from './contrast.ts';
import { defaultGround, derived, fit, fonts, framing, groundNames, grounds, inks, knobs, layout, motion, openingGround, space, type } from './tokens.ts';
import type { Ground } from './tokens.ts';

const decls = (pairs: [string, string][]) => pairs.map(([k, v]) => `--${k}: ${v};`).join(' ');

/** The browser's scheme for its own parts (controls, scroll bars, the canvas) on a ground: dark under the light inks. */
const scheme = (g: Ground) => (grounds[g].ink === 'light' ? 'dark' : 'light');

/** One line per ground, "obsidian: ink 18.20 (16.28), dim 6.07 (5.43), …": each ink measured on the ground and, in
 *  brackets, where it reads worst among the ground and its two surfaces. */
export function contrastSummary(): string {
  return groundNames.map((name) => {
    const { g, surface1, surface2, ink } = grounds[name];
    const measured = Object.entries(inks[ink]).map(([voice, color]) => {
      const lowest = Math.min(...[g, surface1, surface2].map((under) => contrast(color, under)));
      return `${voice} ${contrast(color, g).toFixed(2)} (${lowest.toFixed(2)})`;
    });
    return `${name}: ${measured.join(', ')}`;
  }).join('\n   ');
}

export function tokensCss(): string {
  const groundRule = (name: Ground) => {
    const { ink, surface1, surface2, line, edge } = grounds[name];
    return `[data-ground="${name}"] { color-scheme: ${scheme(name)}; ${decls([
      ['g', `var(--g-${name})`], ['ink', `var(--ink-${ink})`], ['dim', `var(--dim-${ink})`], ['signal', `var(--signal-${ink})`],
      ['surface-1', surface1], ['surface-2', surface2], ['line', line], ['edge', edge],
    ])} }`;
  };
  // The canvas and the page's scroll bar belong to the viewport, which takes them from html; html has no ground of its own
  // (the page shell sets data-ground on body), so these rules read it from body. Thumb in the dim ink, track the ground.
  const canvasRule = (name: Ground, attribute = 'data-ground') =>
    `html:has(> body[${attribute}="${name}"]) { background: var(--g-${name}); color-scheme: ${scheme(name)}; scrollbar-color: var(--dim-${grounds[name].ink}) var(--g-${name}); }`;

  return `/* tokens.css — generated from packages/tokens/src/tokens.ts by \`pnpm build\`; edit the TypeScript, not this file.
   Contrast of each ink on each ground (in brackets, the lowest on the ground and its two surfaces):
   ${contrastSummary()}
   Text is any of the three, or --prose, mixed from the ink. Link underlines and strokes that mean something use the dim ink; --line, --edge and --hair are
   under 3:1 everywhere, so they frame things and never carry meaning on their own. */
:root {
  ${decls(Object.entries(fonts).map(([k, v]) => [`f-${k}`, v]))}
  ${decls(groundNames.map((g) => [`g-${g}`, grounds[g].g]))}
  ${Object.entries(inks).map(([set, voices]) => decls(Object.entries(voices).map(([voice, color]) => [`${voice}-${set}`, color]))).join('\n  ')}
  ${decls(Object.entries(knobs))}
  ${decls(Object.entries(fit))}
  ${Object.entries(type).map(([k, v]) => decls([[`t-${k}`, v]])).join('\n  ')}
  ${decls([...Object.entries(layout), ...Object.entries(framing)])}
  ${decls(Object.entries(space).map(([k, v]) => [k, `calc(${v} * var(--k-space))`]))}
  ${decls(Object.entries(motion))}
}
/* grounds: the page shell sets data-ground on body, and a section, plate or window on another ground sets its own. Each
   names its color scheme, because it is inherited: html is dark on a page that opens on obsidian, its white part is not. */
:root, ${groundRule(defaultGround)}
${groundNames.filter((g) => g !== defaultGround).map(groundRule).join('\n')}
:root, [data-ground] { ${decls(Object.entries(derived))} scrollbar-color: var(--dim) var(--g); }
/* the canvas behind the page (what shows when it is pulled past its end), the browser's own parts and the page's scroll
   bar, on the page's ground. A page that opens on ${openingGround} and goes on to a light ground carries both attributes, and the
   ground it opens on wins: the last rule. On screen only: paper stays white. */
@media screen {
  ${groundNames.map((g) => canvasRule(g)).join('\n  ')}
  ${canvasRule(openingGround, 'data-top-ground')}
}
/* on paper, global/print.css sets --g, --ink and --dim to black on white; the rest of a ground follows from those */
@media print {
  :root, [data-ground] { color-scheme: light; --signal: var(--signal-dark); --surface-1: var(--g); --surface-2: var(--g); --line: var(--hair); --edge: var(--dim); }
}
`;
}
