// Every ink on every ground and surface it can be set on must pass WCAG 2.2 AA, so a palette change that breaks it fails
// `pnpm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AA, contrast, luminance } from '../src/contrast.ts';
import { derived, groundNames, grounds, inks } from '../src/tokens.ts';

test('the contrast formula matches the WCAG reference values', () => {
  assert.equal(contrast('#000000', '#FFFFFF').toFixed(2), '21.00');
  assert.equal(contrast('#777777', '#FFFFFF').toFixed(2), '4.48');
  assert.equal(luminance('#FFFFFF'), 1);
  assert.throws(() => luminance('#FFF'));
});

// dim sets captions and labels, signal sets readings and states: both are text, so both are held to the text threshold
for (const name of groundNames) {
  const { g, surface1, surface2, ink } = grounds[name];
  for (const [voice, color] of Object.entries(inks[ink])) {
    test(`${name}: --${voice} reads as body text on the ground and both surfaces (AA ${AA.text}:1)`, () => {
      for (const [where, under] of Object.entries({ ground: g, 'surface-1': surface1, 'surface-2': surface2 })) {
        const r = contrast(color, under);
        assert.ok(r >= AA.text, `--${voice} ${color} on the ${where} ${under} is ${r.toFixed(2)}:1`);
      }
    });
  }
}

test('the dark inks sit on light grounds and the light inks on dark grounds, surfaces included', () => {
  for (const name of groundNames) {
    const { g, surface1, surface2, ink } = grounds[name];
    for (const under of [g, surface1, surface2]) {
      assert.equal(ink, luminance(under) > 0.18 ? 'dark' : 'light', `${name} ${under}`);
    }
  }
});

test('the edge of a control is stronger than a hairline on every ground', () => {
  for (const name of groundNames) {
    const { g, line, edge } = grounds[name];
    assert.ok(contrast(edge, g) > contrast(line, g), `${name}: edge ${edge}, line ${line}`);
  }
});

// --prose is mixed by the browser: worked out here the same way, and held to AAA, because it sets the long texts
test('paragraphs read at 7:1 or more on every ground and surface', () => {
  const share = Number(/var\(--ink\) (\d+)%/.exec(derived.prose)?.[1]) / 100;
  assert.ok(share > 0, derived.prose);
  const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  for (const name of groundNames) {
    const { g, surface1, surface2, ink } = grounds[name];
    const under = channels(g);
    const prose = '#' + channels(inks[ink].ink).map((v, i) => Math.round(v * share + under[i]! * (1 - share)).toString(16).padStart(2, '0')).join('');
    for (const on of [g, surface1, surface2]) assert.ok(contrast(prose, on) >= 7, `${name}: ${prose} on ${on} is ${contrast(prose, on).toFixed(2)}:1`);
  }
});
