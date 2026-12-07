// Baut aus den gerechneten Zahlen die Slides mit ihren Texten.
// Eine Quelle für die Vorschau im Chat und für die Videos: rechnen.mjs schreibt das Ergebnis nach daten.json,
// die Vorlage (src/slides.ts) zeigt es nur noch an. Texte nur mit echten Werten, fehlt eine Zahl, fällt die Slide weg.

/** Schlüssel, Name für die Vorschau und ob man die Slide abwählen kann */
export const SLIDE_NAMEN = {
	Titel: 'Titel',
	Views: 'Views',
	TopReel: 'Top-Reel',
	ErstesReel: 'Erstes Reel',
	Follower: 'Follower',
	Reels: 'Gepostete Reels',
	Serie: 'Längste Serie',
	Glueckstag: 'Glückstag',
	Creator: 'Lieblings-Creator',
	Typ: 'Insta-Typ',
	Recap: 'Recap',
};

export function bauSlides(d) {
	const de = (n) => n.toLocaleString('de-DE');
	const handle = d.handle ? `@${d.handle}` : 'du';
	const PILLE = `Insta Wrapped ${d.jahr}${d.handle ? ` · @${d.handle}` : ''}`;
	const slides = [];
	const story = (id, props) => slides.push({id, art: 'story', props: {...props, jetztLaeuft: PILLE}});

	story('Titel', {
		thema: 'koralle',
		form: 'ringe',
		teaser: `Schnall dich an, ${handle}`,
		teaserKlein: 'Dein Instagram-Jahr kommt.',
		oben: `Das war ${d.jahr}`,
		gross: 'Dein Insta\nWrapped',
		unten: '',
		klein: 'Dein Jahr als Creator in Zahlen.',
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
			klein: d.reels.rekordTag.anzahl >= 4 ? `Am ${d.reels.rekordTag.datum} waren es sogar ${de(d.reels.rekordTag.anzahl)} an einem Tag.` : '',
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

	if (d.lieblingsCreator) {
		const c = d.lieblingsCreator;
		const teile = [
			{n: c.storys, text: (n) => `${de(n)} Storys angeschaut`},
			{n: c.gespeichert, text: (n) => `${de(n)} Posts gespeichert`},
			{n: c.videos, text: (n) => `${de(n)} Videos geschaut`},
			{n: c.likes, text: (n) => `${de(n)} Posts geliked`},
			{n: c.kommentare, text: (n) => `${de(n)}-mal kommentiert`},
		]
			.filter((t) => t.n >= 2)
			.sort((a, b) => b.n - a.n)
			.slice(0, 2)
			.map((t) => t.text(t.n));
		story('Creator', {
			thema: 'koralle',
			form: 'ringe',
			teaser: 'Einen Account hast du dieses Jahr nicht losgelassen',
			teaserKlein: 'Rate mal, wen.',
			oben: 'Dein Lieblings-Creator',
			gross: `@${c.handle}`,
			unten: '',
			klein: teile.length ? `${teile.join(' und ')}.` : '',
		});
	}

	if (d.typ) {
		const [artikel, ...rest] = d.typ.name.split(' ');
		story('Typ', {
			thema: 'lavendel',
			form: 'ringe',
			teaser: 'Wir wissen jetzt, wer du bist',
			teaserKlein: 'Laut deinen Zahlen.',
			oben: 'Dein Insta-Typ',
			gross: rest.length ? `${artikel}\n${rest.join(' ')}` : artikel,
			unten: '',
			klein: d.typ.warum,
		});
	}

	// Abschluss: die vier stärksten Zahlen, die es gibt
	const kacheln = [];
	if (d.views) kacheln.push({wert: de(d.views), label: 'Views'});
	if (d.follower) kacheln.push({wert: de(d.follower.gesamt), label: 'Follower'});
	if (d.reels) kacheln.push({wert: de(d.reels.anzahl), label: 'Reels'});
	if (d.serie) kacheln.push({wert: de(d.serie.tage), label: 'Tage am Stück'});
	if (kacheln.length < 4 && d.topReel) kacheln.push({wert: de(d.topReel.views), label: 'Views Top-Reel'});
	slides.push({
		id: 'Recap',
		art: 'recap',
		props: {
			thema: 'limette',
			form: 'band',
			teaser: `Das war dein ${d.jahr}, ${handle}`,
			teaserKlein: 'Alles auf einen Blick.',
			titel: `Instagram Wrapped ${d.jahr}`,
			kacheln: kacheln.slice(0, 4),
			typ: d.typ ? `Typ: ${d.typ.name}` : '',
			hinweis: 'Dein eigenes Wrapped: georgkinzel.de/wrapped',
			jetztLaeuft: PILLE,
		},
	});

	return slides;
}

/** Eine Zeile pro Slide, so wie sie im Video steht */
export function vorschauZeile(s) {
	const p = s.props;
	if (s.art === 'recap') return `${p.titel}: ${p.kacheln.map((k) => `${k.wert} ${k.label}`).join(', ')}. ${p.typ}`;
	const gross = typeof p.gross === 'number' ? p.gross.toLocaleString('de-DE') : p.gross.replace('\n', ' ');
	const kern = [p.oben, gross, p.unten].filter(Boolean).join(' ');
	return `„${p.teaser}“ → ${kern}${p.klein ? `. ${p.klein}` : ''}`;
}
