import { mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('..', import.meta.url));
const docs = resolve(root, 'docs');
export const release = '0.2.0';
export const archives = readdirSync(docs, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && /^\d+\.\d+\.\d+$/.test(entry.name))
  .map(entry => entry.name);

export function generate() {
  const output = resolve(root, 'site/.generated');
  if (relative(root, output).split(sep).join('/') !== 'site/.generated') throw new Error('Unsafe generated path');
  rmSync(output, { recursive: true, force: true });
  const pages = [];
  for (const version of ['', ...archives]) {
    mkdirSync(resolve(output, version), { recursive: true });
    const applicable = version || release;
    for (const name of readdirSync(resolve(docs, version)).filter(entry => entry.endsWith('.md'))) {
      const page = version ? `${version}/${name}` : name;
      let content = readFileSync(resolve(docs, page), 'utf8');
      content = content.replace(/\]\((?:\.\.\/)+examples/g, `](https://github.com/elan8/run42-release/tree/v${applicable}/examples`);
      content = content.replace(/\]\(([^)\s]+)\.md(#[^)]*)?\)/g, (match, link, fragment = '') => /^(https?:|mailto:)/.test(link) ? match : `](${link}${fragment})`);
      writeFileSync(resolve(output, page), `---\ndocRelease: '${applicable}'\nsource: docs/${name}\nref: v${applicable}\n---\n\n${content}`);
      pages.push(page);
    }
  }
  return { pages };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) generate();
