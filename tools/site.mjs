// RA2 VM Mobile, 2026-12-18. Stage only authored web pages and the checked runtime.
import { cpSync, mkdirSync, rmSync, writeFileSync, readdirSync, readFileSync, lstatSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { resolve, relative, extname } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'site');
const list = (directory) => readdirSync(directory, { withFileTypes:true, recursive:true })
  .filter(e => !e.isDirectory()).map(e => resolve(e.parentPath, e.name)).sort();
const deny = /\.(exe|dll|mix|iso|map|yrm|sav|vxl|shp|pcx|aud|bik|zip|rar|7z|mp3|mp4|mov|jpeg|jpg|wav|bag|ini|onnx)$/i;
const hash = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const boot = hash(resolve(root,'src/vm86/boot.bin'));
const dist = resolve(root,'dist');
for (const dir of [dist, resolve(root,'portal')]) {
  for (const file of list(dir)) {
    if (lstatSync(file).isSymbolicLink() || deny.test(file)) throw new Error('Unexpected release file ' + file);
    if (extname(file) === '.bin' && hash(file)!==boot) throw new Error('Unexpected firmware file');
    if (/\.wasm$/.test(file) && !/\/(7zz|v86)-[\w-]+\.wasm$/.test(file)) throw new Error('Unexpected WASM module');
  }
}
rmSync(output,{recursive:true,force:true});
mkdirSync(output);
cpSync(resolve(root,'portal'), output, { recursive:true });
cpSync(dist, resolve(output, 'play'), { recursive:true });
writeFileSync(resolve(output,'.nojekyll'),'');
let revision = 'main';
try {
  const gitRoot = execFileSync('git',['rev-parse','--show-toplevel'],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
  if (gitRoot === root) revision=execFileSync('git',['rev-parse','--verify','HEAD'],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
} catch { /* A source archive need not have a Git checkout. */ }
writeFileSync(resolve(output,'SOURCE.txt'),[
  'RA2 VM Mobile, modified 2026-12-18. GPL-3.0-or-later.',
  'Corresponding source and build instructions',
  'https://github.com/yuz940724-gif/ra2-vm-mobile/tree/'+revision,
  'Upstream RA2 VM, ra2-games/ra2 at fc4dd415628216e21e09e80d233ba228692b12dc.',
  'Licenses and third-party sources in play/licenses/ and play/third-party/.',
  'No game program or content is included.',''
].join('\n'));
const worker = resolve(output,'play/sw.js');
const fingerprint = createHash('sha256');
for (const file of list(resolve(output,'play'))) fingerprint.update(relative(output,file)).update(hash(file));
const serial = fingerprint.digest('hex').slice(0,16);
const sw = readFileSync(worker,'utf8').replace("'runtime-v1'", "'runtime-"+serial+"'");
writeFileSync(worker,sw);
console.log('Staged runtime', serial, 'in site/');
