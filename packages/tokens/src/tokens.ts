// The design tokens of "Dual-Polarity Horizon" (design context: .impeccable.md). This file is the single source: tokens.css
// is generated from it (src/css.ts), the page shell reads the grounds for <meta name="theme-color">, and the contrast test
// checks every ink on every ground and surface it is set on. Values are CSS text, written exactly as the stylesheet uses them.

/** The inks of each polarity: `light` ones go on obsidian, `dark` ones on the light grounds. `dim` is the quieter text and
 *  every stroke that means something (link underlines, axes). `signal` is the only hue on the site, and it is data: a
 *  measured value, a live cursor, a check that failed, a status still open. */
export const inks = {
  light: { ink: '#F5F6F6', dim: '#8A8F98', signal: '#F04839' },
  dark: { ink: '#09090B', dim: '#5C5C66', signal: '#B91C1C' },
} as const;
export type InkName = keyof typeof inks;

interface GroundTokens {
  g: string;
  ink: InkName;
  /** Panels and controls on the ground, one step and two steps off it. */
  surface1: string;
  surface2: string;
  /** The hairline around and between things, and the stronger one around a control. Both are under 3:1: they may frame
   *  something that says what it is in words, never be its only sign (a slider's track and a checkbox use the dim ink). */
  line: string;
  edge: string;
  use: string;
}

/** Obsidian above the horizon, gallery white below it, and the mat a print is laid on. The order is the order of the
 *  custom properties in tokens.css. */
export const grounds = {
  obsidian: { g: '#0A0B0B', ink: 'light', surface1: '#111314', surface2: '#17191B', line: '#232628', edge: '#363A3E', use: 'Act I, inset proof plates, RTL windows, the 404' },
  white: { g: '#FFFFFF', ink: 'dark', surface1: '#FAFAFA', surface2: '#F5F5F5', line: '#E4E4E7', edge: '#C8C8CE', use: 'every page below the horizon' },
  plate: { g: '#F5F5F5', ink: 'dark', surface1: '#FFFFFF', surface2: '#EBEBED', line: '#E4E4E7', edge: '#C8C8CE', use: 'recessed gallery mats around prints and drawings' },
} as const satisfies Record<string, GroundTokens>;
export type Ground = keyof typeof grounds;
export const groundNames = Object.keys(grounds) as Ground[];

/** The ground :root starts on, before a page or section sets data-ground. */
export const defaultGround: Ground = 'white';

/** The ground a dual-polarity page opens on: data-top-ground on body, beside the data-ground the page goes on to. */
export const openingGround = 'obsidian' satisfies Ground;

/** Three voices, two families: Geist for names and prose, Geist Mono for readings. Self-hosted latin subsets (fonts.css). */
export const fonts = {
  display: "'Geist', system-ui, sans-serif",
  sans: "'Geist', system-ui, sans-serif",
  mono: "'Geist Mono', ui-monospace, monospace",
} as const;

/** What the dev-only tweaks bar adjusts, with the two trackings below: multipliers, 1 everywhere in a build, and the
 *  weight of the display voice. */
export const knobs = {
  'k-name': '1',
  'k-text': '1',
  'k-space': '1',
  'name-wght': '500',
} as const;

/** The fit of the display voice, closer as it gets larger (tracking, then line height), and the room capitals need.
 *  Prose keeps Geist's own spacing. */
export const fit = {
  'head-track': '-.044em', // names and page titles
  'head-lead': '1.03',
  'title-track': '-.032em', // section heads, card titles
  'title-lead': '1.08',
  'caps-track': '.1em', // capitals in Geist Mono: kickers, labels
} as const;

/** The type scale. */
export const type = {
  // 41 to 62px. On a 320px screen the longest word in a title ("transmitter", 4.9em) takes 202 of the 280px between the
  // page's padding, so a title never makes the page scroll sideways (WCAG 1.4.10 reflow)
  name: 'calc(clamp(2.55rem, 4.1vw, 3.85rem) * var(--k-name))',
  h2: 'calc(clamp(1.95rem, 2.9vw, 2.75rem) * var(--k-name))', // 31 to 44px: section heads
  h3: 'calc(clamp(1.4rem, 1.9vw, 1.75rem) * var(--k-name))', // 22 to 28px: card titles
  lead: 'calc(clamp(1.0625rem, 1rem + .3vw, 1.25rem) * var(--k-text))', // 17 to 20px
  body: 'calc(clamp(1rem, .9375rem + .15vw, 1.0625rem) * var(--k-text))', // 16 to 17px
  small: 'calc(.875rem * var(--k-text))', // 14px: the header, buttons, notes
  mono: 'calc(.8125rem * var(--k-text))', // 13px: spec lines, captions, labels
  'mono-s': 'calc(.75rem * var(--k-text))', // 12px: the smallest text on the site
} as const;

/** The page: the widest its content gets (1320px), the padding beside it, and the column gutter of the 12-column grid. */
export const layout = {
  wrap: '82.5rem',
  pad: 'clamp(1.25rem, 4vw, 3.5rem)',
  gut: 'clamp(1rem, 2vw, 2rem)',
} as const;

/** Frames are square: no outer corner on the site is rounded. Their line is in `derived`. */
export const framing = { radius: '0px' } as const;

/** The spacing steps, before the density multiplier. `rhythm` (88 to 148px) is the space between sections below the horizon. */
export const space = {
  s1: '.5rem', s2: '1rem', s3: '1.5rem', s4: '2.5rem', s5: '4rem', s6: '6.5rem', s7: '10rem',
  rhythm: 'clamp(5.5rem, 10vw, 9.25rem)',
} as const;

/** Motion: one easing curve; --k-motion scales every duration (0 under the tweaks bar's "motion" slider = instant). */
export const motion = { ease: 'cubic-bezier(.22, 1, .36, 1)', 'k-motion': '1' } as const;

/** Worked out on each ground from its own colors. `prose` is the ink a paragraph is set in, a step softer than the names
 *  above it. `hair` is the hairline for decoration: mixed from the ink, so it keeps the strength --line has on the page on
 *  any ground, and on paper. `frame` is the outline of a plate, a window or a print. */
export const derived = {
  prose: 'color-mix(in srgb, var(--ink) 84%, var(--g))',
  hair: 'color-mix(in srgb, var(--ink) 11%, var(--g))',
  frame: '1px solid var(--line)',
} as const;
