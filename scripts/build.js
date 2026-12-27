'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { Script } = require('node:vm');
const parts = require('./parts.json');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file));
const sha256 = data => createHash('sha256').update(data).digest('hex').toUpperCase();
const check = process.argv[2] === '--check';
if (process.argv.length > (check ? 3 : 2)) {
  throw new Error('Usage: node scripts/build.js [--check]');
}

function replaceOne(text, pattern, value, label) {
  let count = 0;
  const result = text.replace(pattern, (_, prefix) => {
    count++;
    return prefix + value;
  });
  if (count !== 1) throw new Error('Expected one ' + label + ', found ' + count);
  return result;
}

// The parts share lexical scope. Never normalize line endings or insert separators.
const bundle = Buffer.concat(parts.map(file => read('src/' + file)));
const source = bundle.toString('utf8');
new Script(source, { filename: 'metro-2039.js' });
const version = source.match(/^\/\/ VERSION: (\d+\.\d+\.\d+)$/m)?.[1];
if (!version) throw new Error('Missing VERSION header');

const installer = replaceOne(read('install.ps1').toString('utf8'),
  /^(\$expected = ')[A-Fa-f0-9]{64}(?=')/gm, sha256(bundle), 'extension checksum');
let readme = replaceOne(read('README.md').toString('utf8'),
  /(\.Hash -ne ')[A-Fa-f0-9]{64}(?=')/g, sha256(installer), 'installer checksum');
readme = replaceOne(readme, /(Версия )\d+\.\d+\.\d+(?=\.$)/gm, version, 'README version');

for (const [file, data] of [
  ['metro-2039.js', bundle],
  ['install.ps1', Buffer.from(installer)],
  ['README.md', Buffer.from(readme)],
]) {
  if (check) {
    if (!data.equals(read(file))) {
      console.error('Out of date: ' + file);
      process.exitCode = 1;
    }
  } else {
    fs.writeFileSync(path.join(root, file), data);
  }
  console.log(sha256(data), file);
}
