// spongebob-nx-installer (2026-12-21; kanelynch-nx-installer's check of 2026-12-08, as a script): the page's uam
// (wasm/uam.mjs) against the port's own (out/deko3d_tools/uam-build/uam.exe, run here with its default flags as the
// page's) on every shader's GLSL (out/deko3d_shaders/glsl_opt). They must be the same byte for byte, or the NRO's cache
// tag says one compiler while the page's cache holds another's code. (out/deko3d_shaders/dksh is not the reference:
// the port's build compiles those with its own variant flags.)
//   node test/uam_native_node.mjs <port>/out/deko3d_shaders <port>/out/deko3d_tools/uam-build/uam.exe
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadUam } from '../lib/uam.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const [dir, exe] = process.argv.slice(2);
if (!dir || !exe) {
  console.error('usage: node test/uam_native_node.mjs <port>/out/deko3d_shaders <uam.exe>');
  process.exit(2);
}
const { default: create } = await import(pathToFileURL(path.join(root, 'wasm', 'uam.mjs')).href);
const uam = await loadUam(create, { print: () => {}, printErr: () => {} });
let same = 0, differ = 0, failed = 0, missing = 0;
const names = fs.readdirSync(path.join(dir, 'glsl_opt')).filter((n) => n.endsWith('.glsl')).sort();
for (const n of names) {
  const src = path.join(dir, 'glsl_opt', n);
  const ref = path.join(os.tmpdir(), `uam_native_${process.pid}.dksh`);
  try {
    execFileSync(exe, ['-s', n.startsWith('vs_') ? 'vert' : 'frag', '-o', ref, src], { stdio: 'ignore' });
  } catch {
    missing++;
    continue;
  }
  const r = uam.compile(n.startsWith('vs_') ? 0 : 4, fs.readFileSync(path.join(dir, 'glsl_opt', n), 'utf8'));
  if (!r.dksh) { failed++; console.log(`${n}: the page's uam failed: ${r.error}`); continue; }
  const want = fs.readFileSync(ref);
  if (Buffer.compare(Buffer.from(r.dksh), want) === 0) same++;
  else { differ++; if (differ <= 8) console.log(`${n}: differs (${r.dksh.length} against ${want.length} bytes)`); }
}
console.log(`${names.length} shaders: ${same} the same, ${differ} differ, ${failed} failed, ${missing} the PC uam failed`);
process.exit(differ || failed ? 1 : 0);
