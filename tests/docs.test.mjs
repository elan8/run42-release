import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { generate, root } from '../scripts/prepare-docs.mjs';

const { pages } = generate();
test('repository-relative guide links resolve before generation', () => {
  for (const page of pages) {
    const source = resolve(root, 'docs', page);
    for (const [, target] of readFileSync(source, 'utf8').matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(?:https?:|#|\/)/.test(target)) continue;
      assert.ok(existsSync(resolve(dirname(source), target.split('#')[0])), `${page}: ${target}`);
    }
  }
});

test('the guides name the released version and no private implementation', () => {
  const version = '0.5.0';
  assert.match(readFileSync(resolve(root, 'docs/index.md'), 'utf8'), new RegExp(`Run42 ${version.replaceAll('.', '\\.')}`));
  assert.doesNotMatch(readFileSync(resolve(root, 'docs/installation.md'), 'utf8'), /No beta package is published yet/);
  for (const page of pages) {
    const content = readFileSync(resolve(root, 'site/.generated', page), 'utf8');
    assert.doesNotMatch(content, /github\.com\/elan8\/run42\/(?:blob|tree|issues)|run42\.simulate|CAPABILITIES\.md|ELAN8_BACKEND_READ_TOKEN/);
    assert.doesNotMatch(content, /releases\/(?:download|tag)\/v0\.0\.0/);
  }
});

test('the 0.1.1 archive links to the matching starter files', () => {
  assert.ok(pages.includes('0.1.1/index.md'));
  const gettingStarted = readFileSync(resolve(root, 'site/.generated/0.1.1/getting-started.md'), 'utf8');
  assert.match(gettingStarted, /run42-release\/tree\/v0\.1\.1\/examples\/domain-rc-circuit/);
});

test('the 0.2.1 archive links to the matching starter files', () => {
  assert.ok(pages.includes('0.2.1/index.md'));
  const gettingStarted = readFileSync(resolve(root, 'site/.generated/0.2.1/getting-started.md'), 'utf8');
  assert.match(gettingStarted, /run42-release\/tree\/v0\.2\.1\/examples\/domain-rc-circuit/);
});

test('the 0.3.1 archive links to the matching starter files', () => {
  assert.ok(pages.includes('0.3.1/index.md'));
  const gettingStarted = readFileSync(resolve(root, 'site/.generated/0.3.1/getting-started.md'), 'utf8');
  assert.match(gettingStarted, /run42-release\/tree\/v0\.3\.1\/examples\/domain-rc-circuit/);
});
