// Rendert die Reel-Fassung (alle Slides hintereinander, 9:16) mit Soundtrack nach ./fertig/reel.mp4.
// Zwei Versuche, weil der erste Render nach einer Änderung manchmal beim Laden der Schrift hängt.
// Der Ton kommt aus musik.mjs (per Code erzeugt, keine Musikdatei). Ohne Ton: node reel.mjs --stumm
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {alsWav, erzeugeMusik} from './musik.mjs';

const stumm = process.argv.includes('--stumm');
const ziel = path.resolve(process.argv.slice(2).find((a) => !a.startsWith('--')) ?? 'fertig');
fs.mkdirSync(ziel, {recursive: true});
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const datei = path.join(ziel, 'reel.mp4');
const ohneTon = path.join(ziel, '.reel-ohne-ton.mp4');
const ton = path.join(ziel, '.reel-ton.wav');

let ok = false;
for (let versuch = 1; versuch <= 2 && !ok; versuch++) {
	try {
		execFileSync(npx, ['remotion', 'render', 'src/index.ts', 'Reel', stumm ? datei : ohneTon, '--timeout=90000', '--concurrency=4', '--log=error'], {stdio: ['ignore', 'ignore', 'inherit']});
		ok = true;
	} catch {
		console.error(`Reel: Versuch ${versuch} fehlgeschlagen`);
	}
}
if (!ok) process.exit(1);

if (!stumm) {
	const daten = JSON.parse(fs.readFileSync('src/daten.json', 'utf8'));
	// Gleiche Längen wie das Reel in Root.tsx: erste Slide 2 s, jede weitere 4 s
	const n = Math.max(1, (daten.slides ?? []).length);
	fs.writeFileSync(ton, alsWav(erzeugeMusik(Array.from({length: n}, (_, i) => (i === 0 ? 2 : 4)))));
	execFileSync(npx, ['remotion', 'ffmpeg', '-v', 'error', '-y', '-i', ohneTon, '-i', ton, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', datei], {stdio: ['ignore', 'ignore', 'inherit']});
	fs.rmSync(ohneTon, {force: true});
	fs.rmSync(ton, {force: true});
}
console.log(`fertig: ${datei}`);
