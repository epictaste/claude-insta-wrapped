// Rendert jede Slide einzeln als MP4 nach ./fertig (oder in den Ordner aus Argument 1).
// Einzeln statt im Stapel: Hängt eine Slide, gibt es einen zweiten Versuch nur für sie.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ziel = path.resolve(process.argv[2] ?? 'fertig');
fs.mkdirSync(ziel, {recursive: true});
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';

const ausgabe = execFileSync(npx, ['remotion', 'compositions', 'src/index.ts', '--quiet'], {encoding: 'utf8'});
const liste = [...new Set(ausgabe.split(/\s+/).filter((z) => /^\d\d-[A-Za-z]+$/.test(z)))];
if (!liste.length) {
	console.error('Keine Slides gefunden. Liegt src/daten.json da?');
	process.exit(1);
}

// Alte Slides aus einem früheren Lauf entfernen, sonst bleiben Dateien mit veralteter Nummer liegen
for (const f of fs.readdirSync(ziel)) if (/^\d\d-.*\.mp4$/.test(f)) fs.rmSync(path.join(ziel, f));

const fehler = [];
for (const id of liste) {
	const datei = path.join(ziel, `${id.toLowerCase()}.mp4`);
	let ok = false;
	for (let versuch = 1; versuch <= 2 && !ok; versuch++) {
		try {
			execFileSync(npx, ['remotion', 'render', 'src/index.ts', id, datei, '--timeout=90000', '--log=error'], {stdio: ['ignore', 'ignore', 'inherit']});
			ok = true;
		} catch {
			console.error(`${id}: Versuch ${versuch} fehlgeschlagen`);
		}
	}
	console.log(ok ? `fertig: ${datei}` : `FEHLER: ${id}`);
	if (!ok) fehler.push(id);
}
if (fehler.length) {
	console.error(`Nicht gerendert: ${fehler.join(', ')}`);
	process.exit(1);
}
console.log(`Alle ${liste.length} Slides liegen in ${ziel}`);
