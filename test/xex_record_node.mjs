// spongebob-nx-installer (2026-12-21): checks the "xex" record coding (lib/sources.js) on the player's own module: the
// page's decode of a .xex (lib/xex.js, wasm/lzx) against the port's image of it, and every container a records file
// lists at its place in that decode.
//   node test/xex_record_node.mjs <game folder> <records.json> [<module>=<port image> ...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CODECS, sha256 } from '../lib/sources.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const [gameDir, recordsPath, ...images] = process.argv.slice(2);
if (!gameDir || !recordsPath) {
  console.error('usage: node test/xex_record_node.mjs <game folder> <records.json> [<module>=<port image> ...]');
  process.exit(2);
}
const lzx = await (await import(pathToFileURL(path.join(root, 'wasm', 'lzx.mjs')).href)).default({
  print: () => {}, printErr: () => {} });
const records = JSON.parse(fs.readFileSync(recordsPath, 'utf8')).records;
const portImage = new Map(images.map((s) => s.split('=')).map(([m, p]) => [m.toLowerCase(), p]));
let bad = 0;
for (const r of records) {
  const stored = new Uint8Array(fs.readFileSync(path.join(gameDir, r.file))).subarray(r.offset, r.offset + r.stored);
  const data = await CODECS[r.codec](stored, r, { lzx });
  let ok = 0;
  for (const c of r.containers) {
    if (await sha256(data.slice(c.at, c.at + c.length)) === c.sha256) ok++;
  }
  bad += r.containers.length - ok;
  let same = '';
  const port = portImage.get(r.file.toLowerCase());
  if (port) {
    const want = new Uint8Array(fs.readFileSync(port));
    const n = Math.min(want.length, data.length);
    let diff = 0;
    for (let i = 0; i < n; i++) if (want[i] !== data[i]) diff++;
    same = `; against the port's image (${want.length} bytes): ${diff} bytes differ in the first ${n}`;
    if (want.length !== data.length) same += `, the sizes differ (${data.length})`;
  }
  console.log(`${r.file} (${r.codec}): decoded ${data.length} bytes (record: ${r.size}); ` +
              `${ok} of ${r.containers.length} containers found at their places${same}`);
}
process.exit(bad ? 1 : 0);
