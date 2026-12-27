// Astro integration: take the comments out of the built stylesheet.
//
// The site's CSS (packages/ui/src) is written to be read, and ships unminified on purpose (`cssMinify: false` in
// astro.config.mjs says why). Its comments are for whoever edits it, so they stay in the repository: this removes them,
// and the blank lines they leave, from dist/_astro/*.css after the build. Rules are not touched.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** A comment, or a string or url() that may hold something that only looks like one. */
const COMMENT = /\/\*[^]*?\*\/|"(?:\\[^]|[^"\\])*"|'(?:\\[^]|[^'\\])*'|url\([^"')]*\)/g;

export const stripComments = (css) =>
  css.replace(COMMENT, (m) => (m.startsWith('/*') ? '' : m)).replace(/[ \t]+$/gm, '').replace(/\n{2,}/g, '\n').trimStart();

export default function stripCssComments() {
  return {
    name: 'strip-css-comments',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const assets = join(fileURLToPath(dir), '_astro');
        for (const name of await readdir(assets)) {
          if (!name.endsWith('.css')) continue;
          const css = await readFile(join(assets, name), 'utf8'), out = stripComments(css);
          await writeFile(join(assets, name), out);
          logger.info(`${name}: ${Buffer.byteLength(css)} → ${Buffer.byteLength(out)} bytes`);
        }
      },
    },
  };
}
