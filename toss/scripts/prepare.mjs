// ../index.html(웹 버전)을 토스 번들용으로 바꿔 toss/index.html 과 public/models 를 만든다
import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs';
const root = new URL('../', import.meta.url), game = new URL('../../', import.meta.url);
let s = readFileSync(new URL('index.html', game), 'utf8');
const rep = (a, b) => { if (!s.includes(a)) throw new Error('없음: ' + a.slice(0, 60)); s = s.replace(a, b); };
s = s.replace(/<script type="importmap">[\s\S]*?<\/script>\n/, '');                 // CDN 대신 npm 패키지를 묶는다
rep("from 'rapier'", "from '@dimforge/rapier3d-compat'");
s = s.replaceAll("'three/addons/", "'three/examples/jsm/");
rep('<script type="module">', '<script type="module" src="/src/bridge.js"></script>\n<script type="module">');
writeFileSync(new URL('index.html', root), s);
mkdirSync(new URL('public/models/', root), { recursive: true });
cpSync(new URL('models/', game), new URL('public/models/', root), { recursive: true });
console.log('prepared toss/index.html + public/models');
