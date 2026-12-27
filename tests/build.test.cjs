'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const outputs = ['metro-2039.js', 'install.ps1', 'README.md'];

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'metro-build-'));
  t.after(() => fs.rmSync(dir, { force: true, recursive: true }));
  for (const name of ['scripts', 'src', 'install.ps1', 'README.md']) {
    fs.cpSync(path.join(root, name), path.join(dir, name), { recursive: true });
  }
  return dir;
}

function build(dir, ...args) {
  const result = spawnSync(process.execPath, ['scripts/build.js', ...args], { cwd: dir, encoding: 'utf8' });
  if (result.error) throw result.error;
  return result;
}

function matchesRelease(dir) {
  for (const file of outputs) {
    assert.ok(fs.readFileSync(path.join(dir, file)).equals(fs.readFileSync(path.join(root, file))), file);
  }
}

test('two builds without a preexisting bundle reproduce all three tracked files', t => {
  for (const dir of [fixture(t), fixture(t)]) {
    const run = build(dir);
    assert.equal(run.status, 0, run.stderr);
    matchesRelease(dir);
    const check = build(dir, '--check');
    assert.equal(check.status, 0, check.stderr);
  }
});

test('check detects drift without overwriting any output', t => {
  const dir = fixture(t);
  const file = path.join(dir, outputs[0]);
  fs.writeFileSync(file, 'stale');
  const run = build(dir, '--check');
  assert.equal(run.status, 1);
  assert.match(run.stderr, /Out of date: metro-2039\.js/);
  assert.equal(fs.readFileSync(file, 'utf8'), 'stale');
});

for (const [name, file, change, expected] of [
  ['omitted module', 'scripts/parts.json',
    text => JSON.stringify(JSON.parse(text).filter(part => part !== 'winter/createWinter.js')), /exactly once/],
  ['empty winter module', 'src/winter/createWinter.js', () => '', /Empty source: winter\/createWinter/],
  ['empty Metro assets', 'src/metro/assets.js', () => '', /Empty source: metro\/assets/],
  ['blank Metro scenes', 'src/metro/scenes.js', () => ' \n', /Empty source: metro\/scenes/],
  ['missing winter entry point', 'src/winter/createWinter.js',
    text => text.replace('function createWinter(', 'function other('), /Missing function createWinter/],
  ['inconsistent version', 'src/shared/preamble.js',
    text => text.replace(/VERSION: .+/, 'VERSION: 999.0.0'), /panel version/],
  ['missing installer hash', 'install.ps1',
    text => text.replace('$expected =', '$missing ='), /extension checksum/],
]) {
  test('reject ' + name + ' before writing', t => {
    const dir = fixture(t);
    const input = path.join(dir, file);
    fs.writeFileSync(input, change(fs.readFileSync(input, 'utf8')));
    const originals = outputs.slice(1).map(name => fs.readFileSync(path.join(dir, name)));
    const run = build(dir);
    assert.equal(run.status, 1);
    assert.match(run.stderr, expected);
    assert.equal(fs.existsSync(path.join(dir, outputs[0])), false);
    outputs.slice(1).forEach((name, i) => assert.ok(originals[i].equals(fs.readFileSync(path.join(dir, name)))));
  });
}
