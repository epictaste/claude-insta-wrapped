import type React from 'react';
import {continueRender, delayRender} from 'remotion';
import {SCHRIFT_URL} from './assets';

// Nachbau Wrapped 2026 (App-Stories, Stand Bildschirmaufnahmen 02.12.2026).
// Spotify Mix ist nicht frei verfügbar; Archivo in voller Breite (wdth 125) und Gewicht 900 kommt am nächsten.
export const FONT = 'ArchivoWide';

// fonts.check() liefert bei unbekannten Familien true, deshalb immer laden
if (typeof document !== 'undefined') {
	const handle = delayRender('Archivo laden');
	const face = new FontFace(FONT, `url(${SCHRIFT_URL})`, {
		weight: '100 900',
		stretch: '62% 125%',
	});
	face
		.load()
		.then((f) => {
			document.fonts.add(f);
			continueRender(handle);
		})
		.catch(() => continueRender(handle));
}

export const W = 1080;
export const H = 1350;
export const FPS = 30;

/** Anthrazit wie im App-Hintergrund, kein reines Schwarz. */
export const BG = '#1c1a1a';
export const BG_RGB: [number, number, number] = [0.11, 0.102, 0.102];

export type ThemaName = 'limette' | 'lavendel' | 'koralle';

interface Thema {
	text: string;
	/** Farbstopps von außen (Halo) nach innen (Kern), werden auf die weichgezeichnete Form gelegt */
	stopps: [number, number, number][];
}

export const THEMEN: Record<ThemaName, Thema> = {
	limette: {
		text: '#c6f07e',
		stopps: [
			BG_RGB,
			BG_RGB,
			[0.78, 0.13, 0.3],
			[0.24, 0.74, 0.27],
			[0.27, 0.8, 0.35],
			[0.32, 0.88, 0.86],
			[0.62, 0.86, 1],
			[0.95, 0.97, 1],
		],
	},
	lavendel: {
		text: '#a093f6',
		stopps: [
			BG_RGB,
			BG_RGB,
			[0.2, 0.1, 0.72],
			[0.38, 0.4, 1],
			[0.6, 0.76, 1],
			[0.52, 0.7, 0.2],
			[0.6, 0.78, 0.26],
		],
	},
	koralle: {
		text: '#ff8a76',
		stopps: [
			BG_RGB,
			BG_RGB,
			[0.85, 0.16, 0.2],
			[0.22, 0.72, 0.3],
			[0.28, 0.72, 0.95],
			[0.62, 0.9, 1],
			[0.96, 0.98, 1],
		],
	},
};

export const schrift = (groesse: number, gewicht = 900, breite = 125): React.CSSProperties => ({
	fontFamily: FONT,
	fontWeight: gewicht,
	fontStretch: `${breite}%`,
	fontVariationSettings: `'wdth' ${breite}, 'wght' ${gewicht}`,
	fontSize: groesse,
	letterSpacing: '-0.03em',
	lineHeight: 1.02,
});
