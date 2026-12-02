#!/usr/bin/env node
import assert from 'node:assert/strict';

const base = process.argv[2] ?? 'http://127.0.0.1:5173';
const app = await fetch(new URL('/', base));
assert.equal(app.status, 200, 'Turin web page must respond HTTP 200');
const html = await app.text();
assert.match(html, /Turin \/ Turing Machine Workbench/, 'Expected Turin web page');

for (const theme of ['phosphor', 'amber', 'ice', 'paper']) {
  const asset = await fetch(new URL('/frames/photographic/processed/' + theme + '-frame.png', base), { method: 'HEAD' });
  assert.equal(asset.status, 200, theme + ' frame must be served');
  assert.match(asset.headers.get('content-type') ?? '', /image\/png/, theme + ' must be a PNG');
}
console.log('DOCTOR OK: Turin HTML and four photographic CRT assets are available at ' + base);
