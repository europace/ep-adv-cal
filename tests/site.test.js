import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { days, germanDays } from '../public/js/days.js';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const files = ['index.html', 'css/styles.css', 'js/app.js', 'js/days.js', 'js/strings.js'];

test('every day has a German translation and no extra ones', () => {
  assert.deepEqual(Object.keys(germanDays).sort(), Object.keys(days).sort());
});

test('every referenced asset exists, relative to the file that uses it', async () => {
  for (const file of files) {
    // CSS url() resolves against the stylesheet; JS and HTML paths resolve against the page.
    const from = pathToFileURL(join(site, file.endsWith('.css') ? file : 'index.html'));
    const text = await readFile(join(site, file), 'utf8');
    for (const [, ref] of text.matchAll(/((?:\.\.\/|\.\/)*assets\/[^"'()\s]+)/g)) {
      await access(new URL(ref, from)).catch(() => assert.fail(`${file} references missing ${ref}`));
    }
  }
});

test('no image is inlined as base64, which would bloat the page', async () => {
  for (const file of files) {
    assert.doesNotMatch(await readFile(join(site, file), 'utf8'), /data:image\//, file);
  }
});
