import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tokensCss } from '../src/css.ts';
import { fit, framing, groundNames, grounds, inks, knobs, layout, motion, space, type } from '../src/tokens.ts';
import { AA, contrast } from '../src/contrast.ts';

const css = tokensCss();

/** The text between the braces that follow `head`, nested rules included. */
function block(head: string, from = css): string {
  const at = from.indexOf(`${head} {`);
  assert.ok(at >= 0, `no ${head}`);
  const open = from.indexOf('{', at);
  let depth = 0;
  for (let i = open; i < from.length; i++) {
    if (from[i] === '{') depth++;
    if (from[i] === '}' && --depth === 0) return from.slice(open + 1, i);
  }
  throw new Error(`${head} is never closed`);
}

/** One rule's declarations: { '--g': 'var(--g-white)', … }. */
const declarations = (head: string, from = css): Record<string, string> =>
  Object.fromEntries(block(head, from).split(';').map((d) => d.trim()).filter(Boolean).map((d) => {
    const colon = d.indexOf(':');
    return [d.slice(0, colon), d.slice(colon + 1).trim()];
  }));

const onPage = (g: string) => `html:has(> body[data-ground="${g}"])`;
const onTop = 'html:has(> body[data-top-ground="obsidian"])';

test('every ground has its custom property and its rule', () => {
  for (const g of groundNames) {
    assert.ok(css.includes(`--g-${g}: ${grounds[g].g};`), `--g-${g}`);
    assert.ok(css.includes(`[data-ground="${g}"] {`), `[data-ground="${g}"]`);
  }
});

test('a ground sets every color that depends on it, under the names the components read', () => {
  for (const g of groundNames) {
    const { ink, surface1, surface2, line, edge } = grounds[g];
    const colors = Object.entries(declarations(`[data-ground="${g}"]`)).filter(([name]) => name.startsWith('--'));
    assert.deepEqual(Object.fromEntries(colors), {
      '--g': `var(--g-${g})`, '--ink': `var(--ink-${ink})`, '--dim': `var(--dim-${ink})`, '--signal': `var(--signal-${ink})`,
      '--surface-1': surface1, '--surface-2': surface2, '--line': line, '--edge': edge,
    }, g);
    for (const [voice, color] of Object.entries(inks[ink])) assert.ok(css.includes(`--${voice}-${ink}: ${color};`), `--${voice}-${ink}`);
  }
});

// html is dark on a page that opens on obsidian and color-scheme is inherited: a ground that left it out would draw the
// browser's own controls dark on white, or light on an inset obsidian plate
test('every ground names its own color scheme', () => {
  for (const g of groundNames) {
    assert.equal(declarations(`[data-ground="${g}"]`)['color-scheme'], grounds[g].ink === 'light' ? 'dark' : 'light', g);
  }
});

// a var() is resolved where the property is declared: on :root alone these would keep the default ground's colors everywhere
test('the hairline, the frame and the inner scroll bars are worked out again on each ground', () => {
  const derived = declarations('[data-ground]');
  assert.match(derived['--hair'] ?? '', /var\(--ink\).*var\(--g\)/);
  assert.match(derived['--frame'] ?? '', /^1px solid var\(--line\)$/);
  assert.equal(derived['scrollbar-color'], 'var(--dim) var(--g)');
});

test('the contrast summary in the header is measured, not typed', () => {
  const header = css.slice(0, css.indexOf('*/')).split('\n').map((l) => l.trim());
  for (const g of groundNames) {
    const measured = header.find((l) => l.startsWith(`${g}: `));
    assert.ok(measured, `no line for ${g}`);
    for (const [voice, color] of Object.entries(inks[grounds[g].ink])) {
      const { g: ground, surface1, surface2 } = grounds[g];
      const ratio = contrast(color, ground).toFixed(2);
      const lowest = Math.min(...[ground, surface1, surface2].map((under) => contrast(color, under))).toFixed(2);
      assert.ok(measured.includes(`${voice} ${ratio} (${lowest})`), `${g}, ${voice} ${ratio} (${lowest}): ${measured}`);
    }
  }
});

test('three voices in two families: Geist and Geist Mono', () => {
  const voices = [...css.matchAll(/--f-([a-z]+): ([^;]+);/g)].map((m) => [m[1], m[2]!.split(',')[0]]);
  assert.deepEqual(voices, [['display', "'Geist'"], ['sans', "'Geist'"], ['mono', "'Geist Mono'"]]);
});

test('every token in tokens.ts reaches the stylesheet', () => {
  const root = declarations(':root');
  const names = [...[knobs, fit, framing, layout, space, motion].flatMap((group) => Object.keys(group)), ...Object.keys(type).map((t) => `t-${t}`)];
  for (const name of names) assert.ok(root[`--${name}`], `--${name}`);
});

test('the canvas, the browser scheme and the page scroll bar follow the page ground: dim thumb on the ground, at least 3:1', () => {
  for (const g of groundNames) {
    const { ink, g: ground } = grounds[g];
    assert.deepEqual(declarations(onPage(g)), {
      background: `var(--g-${g})`,
      'color-scheme': ink === 'light' ? 'dark' : 'light',
      'scrollbar-color': `var(--dim-${ink}) var(--g-${g})`,
    }, g);
    const r = contrast(inks[ink].dim, ground);
    assert.ok(r >= AA.nonText, `thumb on ${g} is ${r.toFixed(2)}:1`);
  }
});

test('a page that opens on obsidian has an obsidian canvas, whatever ground it goes on to', () => {
  const top = declarations(onTop);
  assert.equal(top.background, 'var(--g-obsidian)');
  assert.equal(top['color-scheme'], 'dark');
  assert.equal(top['scrollbar-color'], `var(--dim-${grounds.obsidian.ink}) var(--g-obsidian)`);
  // the two selectors are equally specific, so the later rule is the one that applies
  for (const g of groundNames) assert.ok(css.indexOf(onTop) > css.indexOf(onPage(g)), `${g} comes after the opening ground`);
});

test('the canvas is painted on screen only, so paper stays white', () => {
  const rules = (text: string) => text.split('html:has(').length - 1;
  assert.equal(rules(block('@media screen')), rules(css));
});

// global/print.css turns every ground to black on white by setting --g, --ink and --dim; the rest has to follow from those
test('on paper, nothing a ground sets keeps its screen value', () => {
  const paper = declarations(':root, [data-ground]', block('@media print'));
  const set = Object.keys(declarations('[data-ground="obsidian"]')).filter((name) => !['--g', '--ink', '--dim'].includes(name));
  for (const name of set) assert.ok(paper[name], `${name} keeps its screen value on paper`);
  for (const [name, value] of Object.entries(paper)) assert.doesNotMatch(value, /#[0-9a-f]{3,8}\b/i, name);
  assert.equal(paper['color-scheme'], 'light');
});
