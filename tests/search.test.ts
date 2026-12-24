import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

test('every address on the previous site leads to a project that exists', () => {
  const lines = readFileSync('public/_redirects', 'utf8').split('\n').filter((l) => l.startsWith('/portfolio/'));
  assert.equal(lines.length, 12);
  for (const line of lines) {
    const [, to, status] = line.split(' ');
    assert.equal(status, '301');
    assert.ok(existsSync(`src/content/projects/${to!.replace('/portfolio/', '')}/index.yaml`), line);
  }
});
