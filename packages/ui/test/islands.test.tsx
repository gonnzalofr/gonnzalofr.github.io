// The islands, as far as they can be tested without a browser. What the server renders is what a reader without
// JavaScript keeps, so that is checked as text. The drawings run on a stand-in page: a frame clock moved by hand, a
// canvas that only writes down what it is asked to do, and switches for the reader's side of it (motion, tab, scroll).
import { afterEach, describe, expect, test, vi } from 'vitest';
import * as THREE from 'three';
import { renderToStaticMarkup } from 'react-dom/server';
import { encode, msbString, transitions } from '@portfolio/tmds';
import { BoardViewer } from '../src/islands/BoardViewer.tsx';
import { PcbSculpture } from '../src/islands/PcbSculpture.tsx';
import { field, SignalRibbon } from '../src/islands/SignalRibbon.tsx';
import { TmdsEncoder } from '../src/islands/TmdsEncoder.tsx';
import { VenusArena } from '../src/islands/VenusArena.tsx';
import { finish as materials, look, still } from '../src/islands/board-scene.ts';
import { cssColorToVec3, fade, luminance, mix, motion, readCanvasPalette, withAlpha } from '../src/islands/canvas-tokens.ts';
import { parts, RISE } from '../src/islands/pcb-data.ts';
import { finish as inks, sculpture } from '../src/islands/pcb-sculpture-engine.ts';
import { ribbon } from '../src/islands/signal-ribbon-canvas.ts';
import { ARENA, burst, cubes, DEDUP, found, legs, mountains, pose, RULE, scenes, trail, vote, type Read, type RobotId } from '../src/islands/venus-sim.ts';

const count = (text: string, what: RegExp) => text.match(what)?.length ?? 0;
const poster = { src: 'b.webp', width: 1500, height: 900, alt: 'A board, rendered.' };

// ---- what the server renders

/** Every island in each of its forms, with the ids they would need to share one page. */
const islands = {
  'TmdsEncoder': <TmdsEncoder />,
  'TmdsEncoder, compact': <TmdsEncoder variant="compact" id="small" />,
  'PcbSculpture': <PcbSculpture poster={poster} />,
  'PcbSculpture, above the fold': <PcbSculpture poster={poster} mode="wire" explode={0} eager id="hero" />,
  'SignalRibbon': <SignalRibbon />,
  'SignalRibbon, another byte': <SignalRibbon byte={0xff} id="ones" />,
  'VenusArena': <VenusArena />,
  'VenusArena, again': <VenusArena id="again" />,
  'BoardViewer': <BoardViewer model="m.glb" label="A board." poster={poster} />,
};

describe.each(Object.entries(islands))('%s without JavaScript', (_, island) => {
  const out = renderToStaticMarkup(island);

  test('offers no control that would do nothing', () => {
    const outside = out.replace(/<fieldset[^>]* disabled="".*?<\/fieldset>/gs, '');
    for (const [control] of outside.matchAll(/<(?:input|button|select|a)\b[^>]*>/g)) expect(control).toMatch(/ (?:disabled|hidden)=""/);
  });

  test('names its drawings, sizes its pictures, and draws to the width the site checks', () => {
    expect(count(out, /<svg|<img/g)).toBeGreaterThan(0);
    for (const [svg] of out.matchAll(/<svg[^>]*>/g)) expect(svg).toMatch(/viewBox="0 0 800 \d+"/);
    for (const [drawing] of out.matchAll(/<[^>]* role="img"[^>]*>/g)) expect(drawing).toMatch(/aria-label="[^"]{8,}"/);
    for (const [img] of out.matchAll(/<img[^>]*>/g)) expect(img).toMatch(/ width="1500" height="900" loading="(?:lazy|eager)" decoding="async" alt="A board, rendered\."/);
  });

  test('says things once, in <output>, and leaves styling to the stylesheet', () => {
    expect(out).not.toMatch(/aria-live| style=/);
    expect(out).not.toMatch(/NaN|undefined|Infinity/);
  });
});

test('the islands share a page without sharing an id', () => {
  const ids = [...renderToStaticMarkup(<>{Object.values(islands)}</>).matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
  expect(ids.length).toBeGreaterThan(20);
  expect(ids).toEqual([...new Set(ids)]);
});

describe('TmdsEncoder', () => {
  const full = renderToStaticMarkup(islands.TmdsEncoder), compact = renderToStaticMarkup(islands['TmdsEncoder, compact']);
  const { o } = encode(0xaa, 0);

  test('starts on pixel 170 of the line, which is 0xAA from cnt_r 0', () => {
    expect(full).toContain('<input id="tmds-clock" class="tmds__beam" type="range" min="0" max="799" disabled="" aria-label="Pixel clock" aria-valuetext="clock 170, active video, red 0xAA" value="170"/>');
    expect(full).toContain('<input id="tmds-in" type="range" min="0" max="255" aria-valuetext="0xAA" value="170"/>');
    expect(full).toContain('<input id="tmds-cnt" type="range" min="-8" max="8" step="2" aria-valuetext="0" value="0"/>');
    expect(full).toContain('<span id="tmds-check">self-check: not run — this line needs JavaScript</span>');
  });

  test('gives the codeword the encoder sends, and the RTL’s reasons for it', () => {
    expect(full).toContain(`<output id="tmds-out"><span class="lab__k">q_out[9:0], decodes to 0xAA</span><b id="tmds-res">${msbString(o)}</b> · ${transitions(o)} transitions\ncnt_r 0 → 0</output>`);
    expect(full).toContain('N1 = 4, d[0] = 0\n→ XNOR chain, q_m[8] = 0');
    expect(full).toContain('cnt_r = 0, so q_m[8] = 0 decides\n→ invert, q_out[9] = 1');
  });

  test('draws the word bit 0 first, as it is sent', () => {
    expect(msbString(o)).toBe('1000110011');
    expect(full).toContain('<path class="tmds__trace" d="M0 6H80H160V34H240H320V6H400H480V34H560H640H720V6H800"></path>');
  });

  test('compact is the encoder alone', () => {
    expect(compact).toContain(`<b id="small-res">${msbString(o)}</b> · ${transitions(o)} transitions · XNOR chain</output>`);
    expect(compact).not.toMatch(/tmds__line|tmds__scope|q_m\[8:0\]|small-(?:clock|cnt|run|check)/);
    expect(compact.length).toBeLessThan(full.length / 3);
  });
});

describe('PcbSculpture', () => {
  const out = renderToStaticMarkup(islands.PcbSculpture), hero = renderToStaticMarkup(islands['PcbSculpture, above the fold']);

  test('is the still render, with the drawing and its pause button hidden', () => {
    expect(out).toContain('<img class="pcb__poster" src="b.webp" width="1500" height="900" loading="lazy" decoding="async" alt="A board, rendered."/>');
    expect(out).toMatch(/<canvas class="pcb__canvas" role="img" aria-label="[^"]*579 separate parts[^"]*" tabindex="-1" hidden=""><\/canvas>/);
    expect(out).toContain('<span>still render · taking it apart needs JavaScript</span>');
    expect(out).toContain('<button class="lab__do" type="button" hidden="">pause</button>');
  });

  test('starts split and 26% apart unless the page says otherwise', () => {
    expect(out).toContain('aria-valuetext="26 percent" value="26"/><b class="pcb__percent">26%</b>');
    expect(out).toContain('<button type="button" aria-pressed="true">split</button>');
    expect(hero).toContain('<input id="hero-explode" type="range" min="0" max="100" aria-valuetext="0 percent" value="0"/>');
    expect(hero).toContain('<button type="button" aria-pressed="true">wire</button>');
    expect(hero).toContain('loading="eager"');
  });
});

describe('SignalRibbon', () => {
  test.each([0x00, 0x55, 0xaa, 0xff])('draws the 21 strands of byte %i, and says what it sends', (byte) => {
    const out = renderToStaticMarkup(<SignalRibbon byte={byte} />), { o } = encode(byte, 0), hex = `0x${byte.toString(16).toUpperCase().padStart(2, '0')}`;
    expect(count(out, /stroke-width="/g)).toBe(21);
    expect(out).toContain(`<output class="ribbon__out" id="ribbon-out"><b>${hex}</b>, cnt_r 0 → q_out <b>${msbString(o)}</b> · ${transitions(o)} transition`);
    expect(out).toContain(`aria-label="The ten bits sent for ${hex}, first to last: ${o.join(' ')}.`);
    expect(out).toContain(`<button type="button" aria-pressed="true">${hex}</button>`);
  });

  test('narrows where the wire changes level, and holds the level between', () => {
    const bits = encode(0xaa, 0).o, edges = field.edges(bits);
    expect(edges).toHaveLength(transitions(bits));
    for (const u of edges) expect(field.at(bits, u).pinch).toBeLessThan(0.62);
    bits.forEach((bit, i) => expect(field.at(bits, (i + 0.5) / 10).level).toBe(bit ? 1 : -1));
    expect([field.at(bits, 0).taper, field.at(bits, 1).taper]).toEqual([0, expect.closeTo(0, 6)]);
  });
});

describe('VenusArena', () => {
  const out = renderToStaticMarkup(islands.VenusArena);

  test('shows one burst and what robotv3 makes of it, and says the reads are simulated', () => {
    expect(out).toContain('<span>reads simulated · mission illustrative</span>');
    expect(out).toContain('<output class="arena__verdict" id="venus-out"><b>3 cm cube, 12.0 cm away</b> <span>4 of 6 agree within 5 cm; it needs 2</span></output>');
    expect(count(out, /<td class="is-used">/g)).toBe(4);
    expect(count(out, /<t[dh][ >]/g)).toBe(4 * 7);
  });

  test('labels the arena as illustrative, and its last find is on the map', () => {
    expect(out).toContain('<b>Illustrative</b>, from above');
    expect(out).toContain('aria-valuetext="68 percent of the mission, 4 of 6 cubes found"');
    const json = JSON.parse(/MQTT<\/span>(\{.*?\})/.exec(out)![1]!.replaceAll('&quot;', '"')) as object;
    expect(json).toEqual({ id: 'r2', type: 'cube', x: -79, y: -34, cm: 3, color: 'yellow', temp_c: 22.3 });
  });
});

describe('BoardViewer', () => {
  test('renders the still render, says why it stays still, and hides the reset', () => {
    const out = renderToStaticMarkup(<BoardViewer model="m.glb" label="A board." poster={{ src: 'b.webp', width: 1600, height: 800, alt: 'A board, rendered.' }} />);
    expect(out).toBe('<div class="board__stage"><img class="board__poster" src="b.webp" width="1600" height="800" loading="lazy" decoding="async" alt="A board, rendered."/></div>'
      + '<p class="board__bar"><span class="board__status" id="board-status">still render · turning the model needs JavaScript and WebGL</span><button class="board__reset" type="button" hidden="">reset view</button></p>');
  });
});

// ---- the stand-in page

const grounds = {
  obsidian: { '--g': '#0a0b0b', '--ink': '#f5f6f6', '--dim': '#8a8f98', '--line': '#232628', '--edge': '#363a3e', '--signal': '#f04839' },
  white: { '--g': '#ffffff', '--ink': '#09090b', '--dim': '#5c5c66', '--line': '#e4e4e7', '--edge': '#c8c8ce', '--signal': '#b91c1c' },
  plate: { '--g': '#f5f5f5', '--ink': '#09090b', '--dim': '#5c5c66', '--line': '#e4e4e7', '--edge': '#c8c8ce', '--signal': '#b91c1c' },
};

/** The box a drawing sits in, 800 by 400 pixels, which counts what listens to it. */
class Stage extends EventTarget {
  clientWidth = 800;
  clientHeight = 400;
  listeners = 0;
  classList = { add() {}, remove() {} };
  getBoundingClientRect() { return { left: 0, top: 0, width: 800, height: 400 }; }
  override addEventListener(...on: Parameters<EventTarget['addEventListener']>) { this.listeners++; super.addEventListener(...on); }
  override removeEventListener(...on: Parameters<EventTarget['removeEventListener']>) { this.listeners--; super.removeEventListener(...on); }
}

function page({ reduce = false, search = '', tokens = grounds.obsidian }: { reduce?: boolean; search?: string; tokens?: Record<string, string> } = {}) {
  let next: ((now: number) => void) | null = null, now = 1000;
  let seen: ((entries: { isIntersecting: boolean }[]) => void) | null = null;
  const journal: string[] = [], stage = new Stage();

  const canvas = () => {
    const own: Record<string | symbol, unknown> = { globalAlpha: 1 };
    const context = new Proxy(own, {
      get: (_, name) => (name in own ? own[name] : (...args: unknown[]) => { journal.push(`${String(name)}(${args.join(' ')})`); return { addColorStop() {}, data: [0, 128, 255, 255] }; }),
    });
    return own.canvas = { width: 0, height: 0, style: { transform: '' }, parentElement: stage, getContext: () => context } as unknown as HTMLCanvasElement;
  };
  const preference = Object.assign(new EventTarget(), { matches: reduce }), tab = Object.assign(new EventTarget(), { hidden: false, createElement: canvas });

  vi.stubGlobal('document', tab);
  vi.stubGlobal('location', { search });
  vi.stubGlobal('matchMedia', () => preference);
  vi.stubGlobal('devicePixelRatio', 1);
  vi.stubGlobal('Path2D', class {});
  vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: (name: string) => (tokens as Record<string, string>)[name] ?? '' }));
  vi.stubGlobal('requestAnimationFrame', (f: (now: number) => void) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => { next = null; });
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('IntersectionObserver', class { constructor(f: typeof seen) { seen = f; } observe() {} disconnect() { seen = null; } });

  return {
    stage, canvas, journal,
    /** a frame is on its way */
    get running() { return next !== null; },
    tick(ms = 16) { const f = next; next = null; f?.(now += ms); },
    scrollTo(on: boolean) { seen?.([{ isIntersecting: on }]); },
    hide(hidden: boolean) { tab.hidden = hidden; tab.dispatchEvent(new Event('visibilitychange')); },
    prefer(reduced: boolean) { preference.matches = reduced; preference.dispatchEvent(new Event('change')); },
    /** The last picture drawn: everything since the canvas was last wiped. */
    picture() { return journal.slice(journal.findLastIndex((call) => call.startsWith('clearRect'))); },
  };
}
const element = () => new Stage() as unknown as Element;

afterEach(() => { vi.unstubAllGlobals(); });

// ---- what the drawings share

describe('canvas tokens', () => {
  test('colors mix, fade and measure as CSS would have them', () => {
    expect(mix('#000', '#ffffff', 0.5)).toBe('#808080');
    expect(mix('#0a0b0b', '#f5f6f6', 0)).toBe('#0a0b0b');
    expect(fade('#f04839', 0.5)).toBe('#f0483980');
    expect(fade('#f0483980', 0.5)).toBe('#f0483940');
    expect(cssColorToVec3('#ff0000')).toEqual([1, 0, 0]);
    expect([luminance('#000'), luminance('#fff')]).toEqual([0, expect.closeTo(1, 9)]);
    expect(luminance('#777')).toBeCloseTo(0.1845, 3);
  });

  test('anything but hex is painted on a pixel and read back', () => {
    const { journal } = page();
    expect(cssColorToVec3('color-mix(in srgb, red, blue)')).toEqual([0, 128 / 255, 1]);
    expect(journal).toEqual(['clearRect(0 0 1 1)', 'fillRect(0 0 1 1)', 'getImageData(0 0 1 1)']);
  });

  test('reads the ground it stands on', () => {
    page({ tokens: { ...grounds.obsidian, '--f-mono': ' Mono, monospace' } });
    expect(readCanvasPalette(element())).toMatchObject({ ground: '#0a0b0b', ink: '#f5f6f6', signal: '#f04839', monoFamily: 'Mono, monospace', dark: true });
    page({ tokens: grounds.white });
    expect(readCanvasPalette(element())).toMatchObject({ ground: '#ffffff', ink: '#09090b', edge: '#c8c8ce', dark: false });
  });

  test('a token the ground lacks falls back to one it has, and a see-through one is laid over the ground', () => {
    page({ tokens: { '--g': '#ffffff', '--ink': '#000000', '--hair': '#00000080' } });
    expect(readCanvasPalette(element())).toMatchObject({ surface: '#ffffff', dim: '#000000', line: '#7f7f7f', edge: '#000000', signal: '#000000' });
  });

  test('withAlpha() fades what it draws and puts the alpha back', () => {
    const ctx = { globalAlpha: 0.5 } as CanvasRenderingContext2D, draw = vi.fn(() => expect(ctx.globalAlpha).toBe(0.2));
    withAlpha(ctx, 0.4, draw);
    expect(draw).toHaveBeenCalledOnce();
    expect(ctx.globalAlpha).toBe(0.5);
  });
});

describe('motion()', () => {
  test('runs while it is on screen in a visible tab, in seconds, and never leaps', () => {
    const browser = page(), frame = vi.fn(), loop = motion(element(), frame);
    expect(browser.running).toBe(false);
    browser.scrollTo(true);
    browser.tick();
    browser.tick(20);
    browser.tick(5000);
    expect(frame.mock.calls).toEqual([[1 / 60], [0.02], [0.1]]);
    loop.redraw();                                       // a frame is on its way already
    expect(frame).toHaveBeenCalledTimes(3);
    browser.hide(true);
    expect(browser.running).toBe(false);
    browser.hide(false);
    expect(browser.running).toBe(true);
    browser.scrollTo(false);
    expect(browser.running).toBe(false);
  });

  test.each([['prefers-reduced-motion', { reduce: true }], ['?still', { search: '?still' }]])('%s: it never starts, and redraws only when asked', (_, reader) => {
    const browser = page(reader), frame = vi.fn(), loop = motion(element(), frame);
    browser.scrollTo(true);
    expect([loop.allowed, browser.running]).toEqual([false, false]);
    loop.redraw();
    expect(frame.mock.calls).toEqual([[0]]);
  });

  test('playback the reader starts runs whatever the preference, but not off screen', () => {
    const browser = page({ reduce: true, search: '?still' }), loop = motion(element(), () => {}, { ambient: false });
    browser.scrollTo(true);
    expect([loop.allowed, browser.running]).toEqual([true, true]);
    browser.scrollTo(false);
    expect(browser.running).toBe(false);
  });

  test('follows the preference when it changes, and says so', () => {
    const browser = page(), changed = vi.fn(), loop = motion(element(), () => {}, { changed });
    browser.scrollTo(true);
    browser.prefer(true);
    expect([loop.allowed, browser.running]).toEqual([false, false]);
    browser.prefer(false);
    expect([loop.allowed, browser.running]).toEqual([true, true]);
    expect(changed).toHaveBeenCalledTimes(2);
  });

  test('a pause holds until it is released, and destroy() is the end of it', () => {
    const browser = page(), loop = motion(element(), () => {});
    browser.scrollTo(true);
    loop.hold(true);
    browser.hide(true);
    browser.hide(false);
    expect(browser.running).toBe(false);
    loop.hold(false);
    expect(browser.running).toBe(true);
    loop.destroy();
    browser.hide(false);
    browser.prefer(false);
    expect(browser.running).toBe(false);
  });
});

// ---- the two canvas drawings

/** Each drawing in two states: how it starts, and what a reader can change it to. */
const drawings = {
  'the board': (canvas: HTMLCanvasElement, changed = false) => {
    const from = { mode: 'split', explode: 0.26 } as const, to = { mode: 'solid', explode: 1 } as const;
    const drawing = sculpture(canvas, { parts, rise: RISE }, changed ? to : from);
    return drawing && { drawing, change: () => drawing.show(to) };
  },
  'the ribbon': (canvas: HTMLCanvasElement, changed = false) => {
    const from = encode(0xaa, 0).o, to = encode(0xff, 0).o, drawing = ribbon(canvas, field, changed ? to : from);
    return drawing && { drawing, change: () => drawing.show(to) };
  },
};

describe.each(Object.entries(drawings))('%s on its canvas', (_, make) => {
  test('is drawn before anything moves, then moves only while it is watched', () => {
    const browser = page(), { drawing } = make(browser.canvas())!;
    expect(browser.picture().length).toBeGreaterThan(5);
    expect([drawing.moves, browser.running]).toEqual([true, false]);
    browser.scrollTo(true);
    const before = browser.picture();
    browser.tick();
    browser.tick(400);
    expect(browser.picture()).not.toEqual(before);
    drawing.hold(true);
    expect(browser.running).toBe(false);
    drawing.hold(false);
    browser.hide(true);
    expect(browser.running).toBe(false);
  });

  test.each([['prefers-reduced-motion', { reduce: true }], ['?still', { search: '?still' }]])('%s: one composed frame, and a change is drawn at once and in full', (_, reader) => {
    const browser = page(reader), { drawing, change } = make(browser.canvas())!;
    browser.scrollTo(true);
    const first = browser.picture();
    expect([drawing.moves, browser.running]).toEqual([false, false]);
    change();
    const changed = browser.picture();
    expect(changed).not.toEqual(first);
    expect(browser.running).toBe(false);
    make(browser.canvas(), true);                        // the same picture as one that starts there
    expect(browser.picture()).toEqual(changed);
  });

  test('answers the pointer without a loop', () => {
    const browser = page({ reduce: true });
    make(browser.canvas());
    const first = browser.picture();
    browser.stage.dispatchEvent(Object.assign(new Event('pointermove'), { clientX: 640, clientY: 90 }));
    const probed = browser.picture();
    expect(probed).not.toEqual(first);
    browser.stage.dispatchEvent(new Event('pointerleave'));
    expect(browser.picture()).toEqual(first);
  });

  test('gives up without a canvas, and cleans up when it goes', () => {
    const browser = page(), canvas = browser.canvas();
    expect(make({ ...canvas, getContext: () => null } as unknown as HTMLCanvasElement)).toBeNull();
    const { drawing } = make(canvas)!;
    browser.scrollTo(true);
    expect(browser.stage.listeners).toBeGreaterThan(0);
    drawing.destroy();
    expect([browser.stage.listeners, browser.running, canvas.style.transform]).toEqual([0, false, '']);
  });
});

describe('the board drawing', () => {
  test('is the whole layout: 579 parts, back to front, the board first', () => {
    expect(parts).toHaveLength(579);
    expect(parts[0]!.slice(0, 3)).toEqual([0, 0, 1.54]);
    expect(parts.filter(([, material]) => material === 0)).toHaveLength(1);
    const drawn = parts.filter(([, , , , , edges, body]) => edges || body), hidden = parts.filter((part) => !drawn.includes(part));
    for (const [lift, , height, , , edges, body] of drawn) {
      expect(lift >= 0 && height >= 0).toBe(true);
      expect(edges + body).toMatch(/^m-?\d/);
    }
    expect(hidden.map(([, material]) => material)).toEqual([1, 1, 1, 1, 1, 1]);   // pads out of sight under a package
  });

  test('has the Bluetooth module on its footprint: a board of its own, and 27 parts on it', () => {
    const at = parts.findIndex(([, material, , x, y]) => material === 2 && x === -226.4 && y === -180.8);
    const [own, pads, print, ...on] = parts.slice(at, at + 28);
    expect(on).toHaveLength(25);
    for (const flat of [pads!, print!]) expect(flat.slice(0, 2)).toEqual([own![0], 1]);   // these stay on it as it lifts
    for (const [lift, , height, x, y] of on) {                                           // and the rest rise off it in turn
      expect(lift).toBeGreaterThan(own![0]);
      expect(height).toBeGreaterThan(own![2]);
      expect([Math.abs(x - own![3]) < 130, Math.abs(y - own![4]) < 80]).toEqual([true, true]);
    }
  });

  test.each(Object.entries(grounds))('is matte black on %s, with pads and metal that stand out from it', (_, tokens) => {
    page({ tokens });
    const palette = readCanvasPalette(element()), { solid } = inks(palette);
    const stops = (material: 0 | 3) => (solid[material].body as [number, string][]).map(([, color]) => luminance(color));
    expect(Math.max(...stops(0))).toBeLessThan(luminance('#2a2a2a'));
    expect(Math.max(...stops(3))).toBeGreaterThan(luminance('#888'));
    // the pads are the light ink laid over the mask, and the board's outline is told from the page
    expect(luminance((solid[1].body as string).slice(0, 7))).toBeGreaterThan(0.9);
    expect(solid[0].edge.color.slice(0, 7)).toBe(palette.ink);
  });
});

// ---- the rover

describe('robotv3’s vote', () => {
  const read = (bottom: number | null, mid: number | null = null, top: number | null = null): Read => ({ top, mid, bottom });
  const none = read(null);

  test('takes two reads of six that agree within 5 cm', () => {
    expect(RULE).toEqual({ near: 15, agree: 5, reads: 6, enough: 2 });
    expect(vote([read(12), none, none, read(8), none, none])).toEqual({ hits: 2, used: [0, 3], sure: true, cm: 10, size: 3 });
    expect(vote([read(13), none, none, read(7.9), none, none])).toMatchObject({ hits: 1, sure: false });
  });

  test('gives up when the first read sees nothing, and looks no further than 15 cm', () => {
    expect(vote([none, read(9), read(9), read(9), read(9), read(9)])).toEqual({ hits: 0, used: [], sure: false, cm: null, size: null });
    expect(vote([read(15.1), read(9), read(9), none, none, none])).toMatchObject({ hits: 0 });
    expect(vote([read(15), read(14), none, none, none, none])).toMatchObject({ sure: true });
  });

  test('takes a cube both low beams meet for a large one, and one the top beam meets for a mountain', () => {
    expect(vote([read(10, 10.4), read(10, 10.2), read(10), none, none, none])).toMatchObject({ hits: 3, size: 6 });
    expect(vote(Array.from({ length: 6 }, () => read(10, 10, 10)))).toMatchObject({ hits: 0, sure: false });
  });

  test('no dice make a cube of a mountain or a stray echo, and two reads of six are always enough', () => {
    for (const scene of scenes) for (let cm = 7; cm <= 13; cm += 0.5) for (let seed = 0; seed < 100; seed++) {
      const reads = burst(scene, cm, seed), { sure, hits, size, used } = vote(reads), at = `${scene}, ${cm} cm, seed ${seed}`;
      if (scene === 'mountain' || scene === 'glitch') expect(sure, at).toBe(false);
      if (scene === 'dropout') expect([hits, sure], at).toEqual([2, true]);
      // the size is a vote too: large only if both low beams met it in half of the reads that count
      const both = used.filter((i) => reads[i]!.mid !== null && reads[i]!.bottom !== null).length;
      if (sure) expect(size, at).toBe(both * 2 >= hits ? 6 : 3);
      if (scene === '3 cm') expect(both, at).toBe(0);
    }
    expect(burst('3 cm', 11.5, 2)).toEqual(burst('3 cm', 11.5, 2));
  });
});

describe('the illustrative mission', () => {
  const robots: RobotId[] = ['r1', 'r2'];
  const apart = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

  test.each(robots)('%s keeps to the rover’s rules: it scans in place and roams 40 cm at most', (robot) => {
    legs[robot].forEach(([t, x, y, state], i, all) => {
      const [until, nx, ny] = all[i + 1] ?? [100, x, y], went = Math.hypot(nx - x, ny - y);
      expect(until).toBeGreaterThan(t);
      if (state === 'SCAN' || state === 'STOP') expect(went).toBe(0);
      if (state === 'ROAM') expect(went).toBeLessThan(40.1);
      if (state === 'APPROACH') expect(went).toBeLessThan(RULE.near);
      if (state === 'EVALUATE' && went) expect(went).toBeCloseTo(5, 0);
    });
  });

  test('each find is where a robot stands: 6 cm away, after seeing it within 15 cm', () => {
    for (const cube of cubes) {
      const i = legs[cube.by].findIndex(([t]) => t === cube.t), [from, x, y, state] = legs[cube.by][i - 1]!;
      expect([state, apart(cube, pose(cube.by, cube.t))]).toEqual(['APPROACH', expect.closeTo(6, 1)]);
      expect(apart(cube, { x, y })).toBeLessThanOrEqual(RULE.near);
      expect(found(from)).not.toContain(cube);
    }
    expect([0, 50, 100].map((t) => found(t).length)).toEqual([0, 3, 6]);
  });

  test('no two cubes are close enough to count as one, and nobody drives through a mountain or the tape', () => {
    cubes.forEach((a, i) => { for (const b of cubes.slice(i + 1)) expect(apart(a, b)).toBeGreaterThan(DEDUP); });
    for (const robot of robots) for (let t = 0; t <= 100; t += 0.25) {
      const { x, y } = pose(robot, t);
      expect(Math.abs(x) < ARENA.x && Math.abs(y) < ARENA.y).toBe(true);
      for (const [mx, my, w, h] of mountains) expect(Math.abs(x - mx) < w / 2 && Math.abs(y - my) < h / 2).toBe(false);
    }
  });

  test('a trail starts at the origin and ends at the robot', () => {
    expect(trail('r1', 0)).toEqual([[0, 0]]);
    const { x, y } = pose('r2', 68);
    expect(trail('r2', 68).at(-1)).toEqual([x, y]);
    expect([pose('r1', 0).heading, pose('r2', 0).heading].map(Math.abs)).not.toEqual([0, 0]);
  });
});

// ---- the 3D board

describe('the 3D board', () => {
  const part = (name: string, ...size: [x: number, y: number, z: number]) => {
    const material = new THREE.MeshStandardMaterial({ color: 0x0000ff, metalness: 1, roughness: 1 });
    material.name = name;
    return new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  };

  test('is a matte-black mask with bright metal on it, whatever the export says', () => {
    const mask = part('mat_1', 0.09, 0.05, 0.0016), pad = part('mat_4', 0.001, 0.001, 0.0001), other = part('mat_4', 0.002, 0.001, 0.0001), pins = part('mat_24', 0.01, 0.002, 0.006);
    const print = part('mat_2', 0.05, 0.03, 0.0001), can = part('mat_2', 0.006, 0.006, 0.0055), plastic = part('mat_99', 0.005, 0.005, 0.001);
    const root = new THREE.Group().add(mask, pad, other, pins, print, can, plastic);
    materials(root);
    expect(mask.material.color.getHexString()).toBe('111111');
    expect(mask.material).toMatchObject({ metalness: 0, roughness: 0.8 });
    for (const { material } of [pad, pins, can]) {
      expect(material.metalness).toBeGreaterThanOrEqual(0.9);
      expect(material.roughness).toBeLessThan(0.4);
      expect(luminance(`#${material.color.getHexString()}`)).toBeGreaterThan(0.6);
    }
    expect(print.material).toMatchObject({ metalness: 0, roughness: 0.8 });
    expect(plastic.material).toMatchObject({ metalness: 0, roughness: 0.55 });
    expect(plastic.material.color.getHexString()).toBe('0000ff');
    expect(pad.material).toBe(other.material);
  });

  test('leaves the Bluetooth module as it was modeled: gold edges, and a mask in the same black as the board under it', () => {
    const carrier = part('mat_1', 0.07, 0.05, 0.0015), mask = part('SJR_BTM525_Mask', 0.018, 0.013, 0.0008), gold = part('SJR_BTM525_Gold', 0.018, 0.013, 0.00003);
    mask.material.setValues({ color: 0x111111, metalness: 0, roughness: 0.8 });   // Mask in apps/web/tools/sjr-btm525.py
    const modeled = [mask.material, gold.material];
    materials(new THREE.Group().add(carrier, mask, gold));
    expect([mask.material === modeled[0], gold.material === modeled[1]]).toEqual([true, true]);
    const { color, metalness, roughness } = mask.material;
    expect(carrier.material.color.getHexString()).toBe(color.getHexString());
    expect(carrier.material).toMatchObject({ metalness, roughness });
  });

  test('starts from where the still render was taken', () => {
    const camera = new THREE.PerspectiveCamera();
    camera.up.set(0, 0, 1);
    look(camera, still.az, still.el, still.out);
    const { x, y, z } = camera.position, degrees = (rad: number) => rad * 180 / Math.PI;
    expect(degrees(Math.atan2(x, -y))).toBeCloseTo(-28);
    expect(degrees(Math.asin(z / still.out))).toBeCloseTo(33);
    expect(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(-still.out).distanceTo(camera.position)).toBeCloseTo(0);
  });
});
