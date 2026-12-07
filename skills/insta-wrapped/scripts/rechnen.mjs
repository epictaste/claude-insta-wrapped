#!/usr/bin/env node
// Rechnet aus einem Instagram-Datenexport (JSON) die Zahlen für das Insta Wrapped.
// Aufruf: node rechnen.mjs <export-ordner> <ausgabe.json> [--jahr 2026] [--reels N] [--handle name]
// Nur echte Zahlen aus dem Export. Fehlt etwas, bleibt das Feld null und die Slide fällt weg.
// DMs (your_instagram_activity/messages) werden nie gelesen.

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (name) => {
	const i = args.indexOf(`--${name}`);
	return i >= 0 ? args[i + 1] : undefined;
};
const [exportOrdner, ausgabe] = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
if (!exportOrdner || !ausgabe) {
	console.error('Aufruf: node rechnen.mjs <export-ordner> <ausgabe.json> [--jahr 2026] [--reels N] [--handle name]');
	process.exit(1);
}
const JAHR = Number(opt('jahr') ?? new Date().getFullYear());
const ZONE = 'Europe/Berlin';

// ---------- Hilfen ----------

// Meta speichert UTF-8 als Latin-1-Escapes ("fÃ¼r" statt "für")
const fix = (s) => {
	if (typeof s !== 'string') return s;
	try {
		const b = Buffer.from(s, 'latin1').toString('utf8');
		return b.includes('�') ? s : b;
	} catch {
		return s;
	}
};
const fixTief = (o) => {
	if (Array.isArray(o)) return o.map(fixTief);
	if (o && typeof o === 'object') return Object.fromEntries(Object.entries(o).map(([k, v]) => [fix(k), fixTief(v)]));
	return fix(o);
};

/** Sucht eine Datei im Export (auch wenn der Export in einem Unterordner liegt) */
function finde(relPfadMuster) {
	const treffer = [];
	const geh = (dir, tiefe) => {
		if (tiefe > 6) return;
		for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
			const p = path.join(dir, e.name);
			if (e.isDirectory()) {
				if (e.name === 'messages') continue;
				geh(p, tiefe + 1);
			} else if (relPfadMuster.test(p.split(path.sep).join('/'))) treffer.push(p);
		}
	};
	geh(exportOrdner, 0);
	return treffer.sort();
}
const lies = (p) => fixTief(JSON.parse(fs.readFileSync(p, 'utf8')));

const teile = (ts) => {
	const f = new Intl.DateTimeFormat('de-DE', {timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', weekday: 'long', hourCycle: 'h23'});
	const o = Object.fromEntries(f.formatToParts(new Date(ts * 1000)).map((x) => [x.type, x.value]));
	return {tag: `${o.year}-${o.month}-${o.day}`, jahr: Number(o.year), stunde: Number(o.hour), wochentag: o.weekday};
};
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const datumText = (tag) => {
	const [, m, d] = tag.split('-').map(Number);
	return `${d}.\u00A0${MONATE[m - 1]}`;
};
const tagNr = (tag) => Math.round(Date.UTC(...tag.split('-').map((x, i) => (i === 1 ? Number(x) - 1 : Number(x)))) / 86400000);
const nrTag = (n) => new Date(n * 86400000).toISOString().slice(0, 10);

/** Wert aus string_map_data per Stichwort (Export kommt je nach Sprache deutsch oder englisch) */
const wert = (smd, muster, feld = 'value') => {
	for (const [k, v] of Object.entries(smd ?? {})) if (muster.test(k)) return v?.[feld];
	return undefined;
};
const zahl = (x) => (x === undefined || x === null || x === '' ? undefined : Number(String(x).replace(/[^\d]/g, '')));

const ergebnis = {jahr: JAHR, quelle: {}};
const merke = (feld, datei) => (ergebnis.quelle[feld] = path.relative(exportOrdner, datei));

// ---------- Handle ----------
let handle = opt('handle');
if (!handle) {
	for (const p of finde(/personal_information\/personal_information\.json$/)) {
		const d = lies(p);
		const smd = d?.profile_user?.[0]?.string_map_data;
		handle = wert(smd, /^(benutzername|username)$/i);
		if (handle) merke('handle', p);
	}
}
ergebnis.handle = handle ?? null;

// ---------- Reels mit Insights ----------
const reels = [];
for (const p of finde(/past_instagram_insights\/reels\.json$/)) {
	const d = lies(p);
	for (const e of d.organic_insights_reels ?? []) {
		const smd = e.string_map_data ?? {};
		const ts = wert(smd, /zeitstempel|upload|time/i, 'timestamp') || Object.values(e.media_map_data ?? {})[0]?.creation_timestamp;
		const views = zahl(wert(smd, /wiedergaben|aufrufe|views|plays/i));
		if (!ts || views === undefined) continue;
		const t = teile(ts);
		if (t.jahr !== JAHR) continue;
		reels.push({
			ts,
			...t,
			views,
			kommentare: zahl(wert(smd, /kommentar|comment/i)) ?? 0,
			saves: zahl(wert(smd, /gespeichert|saved|saves/i)) ?? 0,
			dauer: zahl(wert(smd, /^dauer$|duration/i)),
			caption: wert(smd, /untertitel|caption/i) || Object.values(e.media_map_data ?? {})[0]?.title || '',
		});
	}
	merke('reels', p);
}
reels.sort((a, b) => a.ts - b.ts);

const kurzname = (caption) => {
	const m = caption.match(/kommentier[e]?\s+[„"']?([A-ZÄÖÜ0-9]{2,})/i);
	if (m) return `${m[1].toUpperCase()}-Reel`;
	const w = caption.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).slice(0, 3).join(' ');
	return w ? `„${w} …“` : null;
};

if (reels.length) {
	ergebnis.views = reels.reduce((s, r) => s + r.views, 0);
	const erster = reels[0];
	ergebnis.ersterReel = {tag: erster.tag, datum: datumText(erster.tag), views: erster.views};
	const top = reels.reduce((a, b) => (b.views > a.views ? b : a));
	ergebnis.topReel = {tag: top.tag, datum: datumText(top.tag), views: top.views, kommentare: top.kommentare, name: kurzname(top.caption)};
	ergebnis.faktor = erster.views > 0 ? Math.round(top.views / erster.views) : null;
	ergebnis.reelsMitInsights = reels.length;

	// Testreels tragen dieselbe Caption wie das eigentliche Reel: pro Caption nur die stärkste Fassung zählen
	const jeCaption = new Map();
	for (const r of reels) {
		const k = r.caption.trim() || `ohne-caption-${r.ts}`;
		if (!jeCaption.has(k) || jeCaption.get(k).views < r.views) jeCaption.set(k, r);
	}
	const einzeln = [...jeCaption.values()];
	ergebnis.reelsOhneKopien = einzeln.length;

	// Glückstag: Schnitt Views pro Reel je Wochentag
	const proTag = {};
	for (const r of einzeln) (proTag[r.wochentag] ??= []).push(r.views);
	const schnitt = Object.entries(proTag).map(([tag, v]) => ({tag, schnitt: Math.round(v.reduce((s, x) => s + x, 0) / v.length), anzahl: v.length}));
	schnitt.sort((a, b) => b.schnitt - a.schnitt);
	const proStunde = {};
	for (const r of einzeln) (proStunde[r.stunde] ??= []).push(r.views);
	// Eine Uhrzeit zählt erst ab 10 Reels (bei kleinen Accounts ab 3), sonst gewinnt ein Zufallstreffer
	const mindest = einzeln.length >= 60 ? 10 : 3;
	let stunden = Object.entries(proStunde).map(([h, v]) => ({stunde: Number(h), schnitt: Math.round(v.reduce((s, x) => s + x, 0) / v.length), anzahl: v.length}));
	if (stunden.some((x) => x.anzahl >= mindest)) stunden = stunden.filter((x) => x.anzahl >= mindest);
	stunden.sort((a, b) => b.schnitt - a.schnitt);
	ergebnis.wochentag = {
		bester: schnitt[0].tag,
		besterSchnitt: schnitt[0].schnitt,
		schwaechster: schnitt.at(-1).tag,
		schwaechsterSchnitt: schnitt.at(-1).schnitt,
		besteStunde: stunden[0].stunde,
		besteStundeSchnitt: stunden[0].schnitt,
	};
}

// ---------- Gepostete Reels, Serie, Pause ----------
// Testreels markiert der Export mit media_trial (status "active"). "graduated" = wurde später allen Followern gezeigt
// und steht auf dem Profil, zählt also als echtes Reel. Serie und Pause zählen jeden Tag mit einem Post, auch Testreels.
let postTage = [];
let profilTage = null;
let anzahlReels;
let testreels = 0;
for (const p of finde(/your_instagram_activity\/media\/reels\.json$/)) {
	const d = lies(p);
	const media = [];
	for (const e of d.ig_reels_media ?? []) for (const m of e.media ?? []) if (m.creation_timestamp && teile(m.creation_timestamp).jahr === JAHR) media.push(m);
	anzahlReels = media.length;
	postTage = media.map((m) => teile(m.creation_timestamp).tag);
	if (media.some((m) => 'media_trial' in m)) {
		const profil = media.filter((m) => !m.media_trial || m.media_trial.status === 'graduated');
		testreels = media.length - profil.length;
		profilTage = profil.map((m) => teile(m.creation_timestamp).tag);
	}
	merke('gepostet', p);
}
if (!postTage.length && reels.length) {
	postTage = reels.map((r) => r.tag);
	anzahlReels = reels.length;
}
const reelsOverride = opt('reels');
if (postTage.length) {
	const zaehlTage = profilTage ?? postTage;
	ergebnis.reels = {
		anzahl: reelsOverride ? Number(reelsOverride) : profilTage ? profilTage.length : ergebnis.reelsOhneKopien ?? anzahlReels,
		mitTestreels: anzahlReels,
		testreels,
		quelle: reelsOverride
			? 'vom Nutzer angegeben'
			: profilTage
				? 'Reels auf dem Profil, Testreels laut Export (media_trial) nicht gezählt'
				: ergebnis.reelsOhneKopien
					? 'ohne Testreel-Kopien (gleiche Caption)'
					: 'alle Reels im Export',
	};
	const jeTag = {};
	for (const t of zaehlTage) jeTag[t] = (jeTag[t] ?? 0) + 1;
	const rekord = Object.entries(jeTag).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
	ergebnis.reels.rekordTag = {tag: rekord[0], datum: datumText(rekord[0]), anzahl: rekord[1]};
	ergebnis.reels.postTage = Object.keys(jeTag).length;

	const nrs = [...new Set(postTage.map(tagNr))].sort((a, b) => a - b);
	let best = {laenge: 1, start: nrs[0]};
	let lauf = {laenge: 1, start: nrs[0]};
	let pause = {tage: 0, start: null};
	for (let i = 1; i < nrs.length; i++) {
		const diff = nrs[i] - nrs[i - 1];
		if (diff === 1) lauf.laenge++;
		else {
			lauf = {laenge: 1, start: nrs[i]};
			if (diff - 1 > pause.tage) pause = {tage: diff - 1, start: nrs[i - 1] + 1};
		}
		if (lauf.laenge > best.laenge) best = {...lauf};
	}
	ergebnis.serie = {tage: best.laenge, ab: datumText(nrTag(best.start))};
	ergebnis.pause = pause.start === null ? null : {tage: pause.tage, ab: datumText(nrTag(pause.start))};
}

// ---------- Follower ----------
const follower = [];
for (const p of finde(/followers_and_following\/followers_\d+\.json$/)) {
	for (const e of lies(p)) for (const s of e.string_list_data ?? []) if (s.timestamp) follower.push(s.timestamp);
	merke('follower', p);
}
if (follower.length) {
	follower.sort((a, b) => a - b);
	const jeTag = {};
	for (const t of follower) {
		const tag = teile(t).tag;
		jeTag[tag] = (jeTag[tag] ?? 0) + 1;
	}
	const bester = Object.entries(jeTag).sort((a, b) => b[1] - a[1])[0];
	const ersterImJahr = follower.find((t) => teile(t).jahr === JAHR);
	ergebnis.follower = {
		gesamt: follower.length,
		neuImJahr: follower.filter((t) => teile(t).jahr === JAHR).length,
		ersterImJahr: ersterImJahr ? datumText(teile(ersterImJahr).tag) : null,
		allerErster: teile(follower[0]).jahr === JAHR ? datumText(teile(follower[0]).tag) : null,
		besterTag: {tag: bester[0], datum: datumText(bester[0]), plus: bester[1]},
	};
}

// ---------- Gespeichert ----------
for (const p of finde(/saved\/saved_posts\.json$/)) {
	const d = lies(p);
	const liste = Array.isArray(d) ? d : d.saved_saved_media ?? [];
	const imJahr = liste.filter((e) => {
		const ts = e.timestamp ?? e.string_map_data?.['Saved on']?.timestamp;
		return !ts || teile(ts).jahr === JAHR;
	});
	const accounts = {};
	for (const e of imJahr) {
		let acc = e.title || null;
		for (const lv of e.label_values ?? []) {
			if (/eigent|owner/i.test(lv.title ?? '')) {
				for (const inner of lv.dict ?? []) for (const x of inner.dict ?? []) if (/benutzername|username/i.test(x.label)) acc = x.value;
			}
		}
		if (acc) accounts[acc] = (accounts[acc] ?? 0) + 1;
	}
	const top = Object.entries(accounts).sort((a, b) => b[1] - a[1])[0];
	ergebnis.gespeichert = {anzahl: imJahr.length, topAccount: top?.[0] ?? null, topAnzahl: top?.[1] ?? null};
	merke('gespeichert', p);
}

// ---------- Storys angeschaut ----------
for (const p of finde(/story_interactions\/stories_viewed\.json$/)) {
	const d = lies(p);
	const liste = Array.isArray(d) ? d : Object.values(d)[0] ?? [];
	const ts = liste.map((e) => e.timestamp ?? e.string_list_data?.[0]?.timestamp).filter(Boolean).sort((a, b) => a - b);
	if (ts.length) ergebnis.storys = {anzahl: ts.length, seit: datumText(teile(ts[0]).tag)};
	merke('storys', p);
}

// ---------- Antworten unter eigenen Posts ----------
if (handle) {
	let eigene = 0;
	let alle = 0;
	for (const p of finde(/comments\/post_comments_\d+\.json$/)) {
		for (const e of lies(p)) {
			const smd = e.string_map_data ?? {};
			const ts = wert(smd, /^(time|zeit)$/i, 'timestamp');
			if (ts && teile(ts).jahr !== JAHR) continue;
			alle++;
			if (wert(smd, /media owner|eigent/i) === handle) eigene++;
		}
		merke('kommentare', p);
	}
	if (alle) ergebnis.antworten = {eigene, alle};
}

// ---------- Insta-Typ (feste Regeln, Reihenfolge = Vorrang) ----------
const r = ergebnis;
const typen = [
	{name: 'Der Viral-Glückspilz', wenn: () => r.topReel && r.views && r.topReel.views / r.views >= 0.25, warum: () => `Ein Reel brachte ${Math.round((r.topReel.views / r.views) * 100)} % all deiner Views.`},
	{name: 'Der Dauersender', wenn: () => r.reels && r.serie && (r.reels.anzahl >= 100 || r.serie.tage >= 14), warum: () => `${r.reels.anzahl} Reels und ${r.serie.tage} Tage am Stück.`},
	{name: 'Die Nachteule', wenn: () => r.wochentag && r.wochentag.besteStunde >= 21, warum: () => `Deine Reels laufen um ${r.wochentag.besteStunde} Uhr am besten.`},
	{name: 'Der Frühaufsteher', wenn: () => r.wochentag && r.wochentag.besteStunde < 9, warum: () => `Deine Reels laufen um ${r.wochentag.besteStunde} Uhr morgens am besten.`},
	{name: 'Das Comeback', wenn: () => r.pause && r.pause.tage >= 21, warum: () => `${r.pause.tage} Tage Pause, und trotzdem weitergemacht.`},
	{name: 'Der Sammler', wenn: () => r.gespeichert && r.gespeichert.anzahl >= 300, warum: () => `${r.gespeichert.anzahl} gespeicherte Posts.`},
	{name: 'Der Durchstarter', wenn: () => true, warum: () => (r.views ? `${r.views.toLocaleString('de-DE')} Views in einem Jahr.` : 'Du hast angefangen. Das ist mehr als die meisten.')},
];
const typ = typen.find((t) => t.wenn());
ergebnis.typ = {name: typ.name, warum: typ.warum()};

fs.mkdirSync(path.dirname(path.resolve(ausgabe)), {recursive: true});
fs.writeFileSync(ausgabe, JSON.stringify(ergebnis, null, 2));
console.log(JSON.stringify(ergebnis, null, 2));
