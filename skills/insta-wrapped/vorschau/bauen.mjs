// Nur für Entwickler: bündelt die Browser-Vorschau zu vorschau/vorlage.html (eine Datei, alles eingebettet).
// Braucht esbuild, react, react-dom, remotion und @remotion/player in einem node_modules-Ordner,
// z. B. aus einer installierten Kopie der Vorlage: node bauen.mjs <pfad/zu/node_modules>
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const hier = path.dirname(fileURLToPath(import.meta.url));
const module = path.resolve(process.argv[2] ?? path.join(hier, '../vorlage/node_modules'));
const require = createRequire(path.join(module, 'x.js'));
const esbuild = require('esbuild');

const ersatz = {
	name: 'assets-eingebettet',
	setup(b) {
		b.onResolve({filter: /^\.\/assets$/}, () => ({path: path.join(hier, 'assets-eingebettet.ts')}));
	},
};

const out = await esbuild.build({
	entryPoints: [path.join(hier, 'app.tsx')],
	bundle: true,
	minify: true,
	format: 'iife',
	write: false,
	jsx: 'automatic',
	nodePaths: [module],
	// Immer genau eine Kopie von React und Remotion, auch wenn vorlage/ eigene node_modules hat
	alias: Object.fromEntries(['react', 'react-dom', 'remotion', '@remotion/player'].map((p) => [p, path.join(module, p)])),
	loader: {'.ttf': 'dataurl', '.svg': 'dataurl', '.json': 'json'},
	define: {'process.env.NODE_ENV': '"production"'},
	plugins: [ersatz],
	logLevel: 'warning',
});
const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Instagram Wrapped</title>
<style>html,body{margin:0;background:#121111;color:#fff;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}</style>
</head>
<body>
<div id="app"></div>
<script>window.WRAPPED = /*__DATEN__*/null;</script>
<script>${js}</script>
</body>
</html>
`;
fs.writeFileSync(path.join(hier, 'vorlage.html'), html);
console.log(`vorlage.html: ${(html.length / 1024).toFixed(0)} KB`);
