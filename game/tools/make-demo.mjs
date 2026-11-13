// Packages the built game for the published demo: a small page (demo/index.html) plus one script
// (demo/app.js). Run with: npm run demo, then publish demo/index.html with app.js beside it.
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const html = readFileSync('dist/index.html', 'utf8');
const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1].trim();
const bundle = readdirSync('dist/assets').find((name) => name.startsWith('index-') && name.endsWith('.js'));
mkdirSync('demo', { recursive: true });
copyFileSync(`dist/assets/${bundle}`, 'demo/app.js');
writeFileSync('demo/index.html', `<title>BOPIS Gray Box</title>\n<style>\n:root { color-scheme: dark; }\n${css}\n</style>\n\n${body}\n\n<script type="module" src="app.js"></script>\n`);
console.log('Wrote demo/index.html and demo/app.js');
