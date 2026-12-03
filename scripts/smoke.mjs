#!/usr/bin/env node
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const binary = 'presets/binary-increment.json';
const beaver = 'presets/busy-beaver-2.json';
const multiplication = 'presets/unary-multiplication.json';
const empty = 'presets/empty.json';
const evidence = [];

function invoke(command, args, input) {
  const result = spawnSync(command, args, {
    cwd: root,
    encoding: 'utf8',
    input,
    timeout: 60_000,
    env: process.env
  });
  if (result.error) throw result.error;
  return { code: result.status, output: (result.stdout ?? '') + (result.stderr ?? '') };
}

function scenario(name, args, expectedCode, patterns, input, forbidden = []) {
  const result = invoke(process.execPath, ['apps/cli/dist/cli.mjs', ...args], input);
  evidence.push('### ' + name + '\n$ node apps/cli/dist/cli.mjs ' + args.map(JSON.stringify).join(' ') +
    '\nexit=' + result.code + '\n' + result.output);
  assert.equal(result.code, expectedCode, name + ' exit status');
  for (const regex of patterns) {
    assert.match(result.output, regex, name + ': expected ' + regex);
  }
  for (const regex of forbidden) assert.doesNotMatch(result.output, regex, name);
  console.log('PASS: ' + name);
}

const build = invoke('pnpm', ['build:cli']);
assert.equal(build.code, 0, 'CLI build must complete: ' + build.output);

scenario('binary run', ['--machine', binary, '--input', '1011'], 0, [
  /STATUS: ACCEPTED/, /STEPS: 8/, /OUTPUT: 1100/, /STEP 001[^\n]*\nTAPE:[^\n]*\n[^\n]*\^\nHEAD INDEX: 1[^\n]*STATE: scan/
]);
scenario('binary step', ['--machine', binary, '--input', '1011', '--mode', 'step'], 0, [
  /STEP 001/, /STATUS: ACCEPTED/, /OUTPUT: 1100/
], '\n'.repeat(8));
scenario('interactive step then quit', ['--machine', binary, '--input', '1011', '--mode', 'step'], 0, [
  /STEP 001/, /STOPPED BY USER/
], '\nq\n', [/STEP 002/, /STATUS: ACCEPTED/]);
scenario('interactive EOF', ['--machine', binary, '--input', '1011', '--mode', 'step'], 0, [
  /STOPPED BY USER/
], '', [/STEP 001/, /STATUS: ACCEPTED/]);
scenario('busy beaver', ['--machine', beaver, '--input', ''], 0, [
  /STEPS: 6/, /STATUS: ACCEPTED/, /OUTPUT: 1111/
]);
scenario('empty editor template', ['--machine', empty, '--input', ''], 0, [
  /STATUS: UNDEFINED/, /STEPS: 0/, /No transition/
]);
scenario('unary multiplication', ['--machine', multiplication, '--input', '11#111'], 0, [
  /STATUS: ACCEPTED/, /OUTPUT: 111111/, /STEP 001/
]);
scenario('unary multiplication by zero', ['--machine', multiplication, '--input', '#111'], 0, [
  /STATUS: ACCEPTED/, /OUTPUT: $/m
]);
scenario('unary malformed input', ['--machine', multiplication, '--input', '1#1#1'], 0, [
  /STATUS: REJECTED/
]);
scenario('step limit', ['--machine', binary, '--input', '1011', '--nmax', '2'], 0, [
  /STATUS: STEP-LIMIT/, /STEPS: 2/, /OUTPUT: 1011/
]);
scenario('invalid input', ['--machine', binary, '--input', '2'], 1, [
  /not in input alphabet/i
]);
scenario('terminal workbench', ['--tui'], 0, [
  /TERMINAL WORKBENCH/, /STEP 001/, /OUTPUT: 1100/,
  /OUTPUT: 1111\n/, /OUTPUT: 111111111111\n/,
  /STATUS: STEP-LIMIT/, /not in input alphabet/, /STATUS: UNDEFINED/,
  /STATUS: REJECTED/, /SESSION CLOSED/
], 's\nr\nx\n2\nr\n3\ni 111#1111\nr\ni 1#1#1\nr\n1\nn 2\nr\ni 2\nl presets/empty.json\nr\nq\n');

const outdir = join(root, '.verification', 'evidence');
mkdirSync(outdir, { recursive: true });
const path = join(outdir, 'cli-' + new Date().toISOString().replaceAll(':', '-') + '.txt');
writeFileSync(path, 'Turin CLI smoke test / ' + new Date().toISOString() + '\n\n' + evidence.join('\n'), 'utf8');
console.log('CLI smoke PASS; evidence: ' + path);
