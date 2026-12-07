// Baut aus daten.json (geschrieben von scripts/rechnen.mjs) die Slides.
// Fehlt eine Zahl im Export, fällt die Slide weg. Texte nur mit echten Werten.
import daten from './daten.json';
import type {RecapProps} from './Recap';
import type {StoryProps} from './Story';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const d = daten as any;
const de = (n: number): string => n.toLocaleString('de-DE');
const handle = d.handle ? `@${d.handle}` : 'du';
const PILLE = `Insta Wrapped ${d.jahr}${d.handle ? ` · @${d.handle}` : ''}`;

export type Slide = {id: string; art: 'story'; props: StoryProps} | {id: string; art: 'recap'; props: RecapProps};
const slides: Slide[] = [];
const story = (id: string, props: Omit<StoryProps, 'jetztLaeuft'>) => slides.push({id, art: 'story', props: {...props, jetztLaeuft: PILLE}});

story('Titel', {
	thema: 'koralle',
	form: 'ringe',
	teaser: `Schnall dich an, ${handle}`,
	teaserKlein: 'Dein Instagram-Jahr kommt.',
	oben: '',
	gross: 'Instagram\nWrapped',
	unten: 'mit Claude erstellt',
	klein: `Dein Jahr ${d.jahr} als Creator.`,
	logos: true,
});

if (d.views && d.ersterReel) {
	story('Views', {
		thema: 'limette',
		form: 'band',
		teaser: 'Deine Reels liefen dieses Jahr ziemlich oft',
		teaserKlein: 'Wir haben mitgezählt.',
		oben: d.views >= 100000 ? 'Wahnsinn' : 'Nicht schlecht',
		gross: d.views,
		unten: 'Views',
		klein: `Seit deinem ersten Reel am ${d.ersterReel.datum}.`,
	});
}

if (d.topReel) {
	const name = d.topReel.name ? (d.topReel.name.endsWith('-Reel') ? `Das ${d.topReel.name}. ` : `Das Reel ${d.topReel.name}. `) : '';
	story('TopReel', {
		thema: 'koralle',
		form: 'band',
		teaser: 'Ein Reel ist komplett eskaliert',
		teaserKlein: `Am ${d.topReel.datum}.`,
		oben: 'Dein Top-Reel',
		gross: d.topReel.views,
		unten: 'Views',
		klein: `${name}Dazu ${de(d.topReel.kommentare)} Kommentare.`,
	});
}

if (d.ersterReel && d.faktor) {
	story('ErstesReel', {
		thema: 'limette',
		form: 'ringe',
		teaser: 'Weißt du noch, dein erstes Reel?',
		teaserKlein: `${d.ersterReel.datum}.`,
		oben: 'Damals',
		gross: d.ersterReel.views,
		unten: 'Views',
		klein: d.faktor >= 2 ? `Dein Top-Reel hatte ${de(d.faktor)}-mal so viele.` : 'Und dann ging es weiter.',
	});
}

if (d.follower) {
	const ab = d.follower.allerErster ? `Am ${d.follower.allerErster} kam dein erster Follower` : `Am ${d.follower.ersterImJahr} kam dein erster neuer Follower`;
	story('Follower', {
		thema: 'lavendel',
		form: 'wellen',
		teaser: d.follower.allerErster || d.follower.ersterImJahr ? ab : `Deine Follower ${d.jahr}`,
		teaserKlein: 'Und dann ging es los.',
		oben: 'Heute sind es',
		gross: d.follower.gesamt,
		unten: 'Follower',
		klein: `Dein bester Tag war der ${d.follower.besterTag.datum}. Plus ${de(d.follower.besterTag.plus)} an einem Tag.`,
	});
}

if (d.reels) {
	story('Reels', {
		thema: 'lavendel',
		form: 'band',
		teaser: 'Du hast ganz schön was gedreht',
		teaserKlein: 'Und zwar nicht wenige.',
		oben: 'Gepostet',
		gross: d.reels.anzahl,
		unten: 'Reels',
		klein: d.reels.rekordTag.anzahl > 2 ? `Am ${d.reels.rekordTag.datum} waren es sogar ${de(d.reels.rekordTag.anzahl)} an einem Tag.` : `An ${de(d.reels.postTage)} verschiedenen Tagen.`,
	});
}

if (d.serie && d.serie.tage >= 2) {
	story('Serie', {
		thema: 'koralle',
		form: 'wellen',
		teaser: 'Du hast ziemlich durchgezogen',
		teaserKlein: d.serie.tage >= 7 ? 'Fast jeden Tag.' : 'Schritt für Schritt.',
		oben: 'Längste Serie',
		gross: d.serie.tage,
		unten: 'Tage am Stück',
		klein: `Vom ${d.serie.ab} bis zum ${d.serie.bis}. Jeden einzelnen Tag.`,
	});
}

if (d.wochentag) {
	const w = d.wochentag;
	const x = w.schwaechsterSchnitt > 0 ? w.besterSchnitt / w.schwaechsterSchnitt : 0;
	const vergleich = x >= 2 ? `${Number.isInteger(x) ? '' : 'Mehr als '}${Math.floor(x)}-mal so viele wie am ${w.schwaechster}. ` : '';
	story('Glueckstag', {
		thema: 'limette',
		form: 'wellen',
		teaser: 'Ein Wochentag lief besser als alle anderen',
		teaserKlein: 'Rate mal.',
		oben: 'Dein Glückstag',
		gross: w.bester,
		unten: `${de(w.besterSchnitt)} Views pro Reel`,
		klein: `${vergleich}Am besten um ${w.besteStunde} Uhr.`,
	});
}

if (d.gespeichert && d.gespeichert.anzahl > 0) {
	const top = d.gespeichert.topAccount ? `${de(d.gespeichert.topAnzahl)} davon von @${d.gespeichert.topAccount}.` : '';
	const storys = d.storys ? ` Dazu ${de(d.storys.anzahl)} Storys angeschaut.` : '';
	story('Gespeichert', {
		thema: 'koralle',
		form: 'ringe',
		teaser: 'Und wenn du nicht postest?',
		teaserKlein: 'Dann scrollst du.',
		oben: 'Gespeichert',
		gross: d.gespeichert.anzahl,
		unten: 'Posts',
		klein: `${top}${storys}`.trim(),
	});
}

if (d.typ) {
	const [artikel, ...rest] = d.typ.name.split(' ');
	const antworten = d.antworten && d.antworten.eigene >= 50 ? ` Und ${de(d.antworten.eigene)} Antworten unter deinen eigenen Posts.` : '';
	story('Typ', {
		thema: 'lavendel',
		form: 'ringe',
		teaser: 'Wir wissen jetzt, wer du bist',
		teaserKlein: 'Laut deinen Zahlen.',
		oben: 'Dein Insta-Typ',
		gross: rest.length ? `${artikel}\n${rest.join(' ')}` : artikel,
		unten: '',
		klein: `${d.typ.warum}${antworten}`,
	});
}

// Abschluss: die vier stärksten Zahlen, die es gibt
const kacheln: {wert: string; label: string}[] = [];
if (d.views) kacheln.push({wert: de(d.views), label: 'Views'});
if (d.follower) kacheln.push({wert: de(d.follower.gesamt), label: 'Follower'});
if (d.reels) kacheln.push({wert: de(d.reels.anzahl), label: 'Reels'});
if (d.serie) kacheln.push({wert: de(d.serie.tage), label: 'Tage am Stück'});
if (kacheln.length < 4 && d.topReel) kacheln.push({wert: de(d.topReel.views), label: 'Views Top-Reel'});
if (kacheln.length < 4 && d.gespeichert) kacheln.push({wert: de(d.gespeichert.anzahl), label: 'gespeichert'});
slides.push({
	id: 'Recap',
	art: 'recap',
	props: {
		thema: 'limette',
		form: 'band',
		teaser: `Das war dein ${d.jahr}, ${handle}`,
		teaserKlein: 'Gemacht mit Claude.',
		titel: `Instagram Wrapped ${d.jahr}`,
		kacheln: kacheln.slice(0, 4),
		typ: d.typ ? `Typ: ${d.typ.name}` : '',
		jetztLaeuft: PILLE,
	},
});

/** Slides mit fortlaufender Nummer im Namen (01-Titel, 02-Views, …) */
export const SLIDES: Slide[] = slides.map((s, i) => ({...s, id: `${String(i + 1).padStart(2, '0')}-${s.id}`}));
