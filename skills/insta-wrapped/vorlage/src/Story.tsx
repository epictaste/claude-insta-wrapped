import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {HoloBg, type FormName} from './HoloBg';
import {schrift, THEMEN, type ThemaName} from './theme';

const klemm = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ausEase = (t: number): number => 1 - Math.pow(1 - t, 4);

/** App-Rahmen: „läuft gerade“-Pille und Ton oben; Teilen unten mittig, Weiter unten rechts. */
export function AppRahmen({jetztLaeuft, teilen}: {jetztLaeuft: string; teilen: number}) {
	const knopf: React.CSSProperties = {
		width: 64,
		height: 64,
		borderRadius: 999,
		background: 'rgba(20,20,20,0.55)',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		color: 'white',
	};
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: 40, left: 40, right: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
				{/* Platzhalter, damit die Pille mittig bleibt */}
				<div style={{width: 64, height: 64}} />
				<div
					style={{
						...schrift(24, 700, 100),
						letterSpacing: 0,
						color: 'white',
						background: 'rgba(20,20,20,0.55)',
						padding: '14px 26px',
						borderRadius: 999,
						display: 'flex',
						alignItems: 'center',
						gap: 12,
					}}
				>
					<svg width="22" height="20" viewBox="0 0 22 20">
						{[0, 6, 12, 18].map((x, i) => (
							<rect key={x} x={x} y={[8, 2, 6, 11][i]} width="3.4" height={[12, 18, 14, 9][i]} rx="1.5" fill="white" />
						))}
					</svg>
					{jetztLaeuft}
				</div>
				<div style={knopf}>
					<svg width="28" height="28" viewBox="0 0 24 24">
						<path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="white" />
						<path d="M16 9 C17.5 10.5 17.5 13.5 16 15 M18.5 7 C21 9.5 21 14.5 18.5 17" stroke="white" strokeWidth="1.8" fill="none" strokeLinecap="round" />
					</svg>
				</div>
			</div>
			<div style={{position: 'absolute', bottom: 44, right: 44, display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'white', ...schrift(18, 600, 100), letterSpacing: 0}}>
				<div style={{marginBottom: 10, textShadow: '0 0 8px rgba(0,0,0,0.9), 0 0 2px #000'}}>Weiter</div>
				<div style={{...knopf, width: 56, height: 56, background: 'rgba(20,20,20,0.6)'}}>
					<svg width="24" height="24" viewBox="0 0 24 24">
						<path d="M4 12 H20 M13 5 L20 12 L13 19" stroke="white" strokeWidth="2.4" fill="none" strokeLinecap="round" />
					</svg>
				</div>
			</div>
			<div
				style={{
					position: 'absolute',
					bottom: 50,
					left: 0,
					right: 0,
					display: 'flex',
					justifyContent: 'center',
					opacity: teilen,
				}}
			>
				<div style={{...schrift(26, 700, 100), letterSpacing: 0, background: 'white', color: '#111', padding: '18px 40px', borderRadius: 999}}>
					Story teilen
				</div>
			</div>
		</AbsoluteFill>
	);
}

/** Instagram-App-Symbol: Verlaufs-Quadrat mit Kamera-Umriss */
function InstaIcon({groesse}: {groesse: number}) {
	return (
		<svg width={groesse} height={groesse} viewBox="0 0 100 100">
			<defs>
				<radialGradient id="insta-verlauf" cx="28%" cy="107%" r="150%">
					<stop offset="0" stopColor="#fdf497" />
					<stop offset="0.05" stopColor="#fdf497" />
					<stop offset="0.45" stopColor="#fd5949" />
					<stop offset="0.6" stopColor="#d6249f" />
					<stop offset="0.9" stopColor="#285AEB" />
				</radialGradient>
			</defs>
			<rect width="100" height="100" rx="24" fill="url(#insta-verlauf)" />
			<rect x="21" y="21" width="58" height="58" rx="17" stroke="white" strokeWidth="7" fill="none" />
			<circle cx="50" cy="50" r="14" stroke="white" strokeWidth="7" fill="none" />
			<circle cx="67.5" cy="32.5" r="4.6" fill="white" />
		</svg>
	);
}

/** Instagram-Logo über der Überzeile, wie Spotify sein Logo über die Ankündigung setzt */
export function LogoZeile({t}: {t: number}) {
	return (
		<div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: 34, opacity: t, transform: `scale(${0.8 + t * 0.2})`}}>
			<InstaIcon groesse={120} />
		</div>
	);
}

// type statt interface: Remotion verlangt Record-kompatible Props
export type StoryProps = {
	/** Reel-Fassung, siehe HoloBg */
	reel?: boolean;
	thema: ThemaName;
	form: FormName;
	teaser: string;
	teaserKlein: string;
	oben: string;
	/** Zahl zählt hoch, Text (auch mehrzeilig mit \n) erscheint als Ganzes */
	gross: number | string;
	unten: string;
	klein: string;
	jetztLaeuft: string;
	/** Instagram-Logo über der Überzeile (Titel-Slide) */
	logos?: boolean;
	/** Reel: ab welchem Bild die Slide einsteigt und wie schnell sie läuft (1.5 = 6 s in 4 s) */
	start?: number;
	tempo?: number;
};

/** Eine Wrapped-Story: Teaser-Satz, Formen wachsen, Zahl erscheint. 6 Sekunden. */
export function Story(p: StoryProps) {
	const f = (p.start ?? 0) + useCurrentFrame() * (p.tempo ?? 1);
	const {fps} = useVideoConfig();
	const farbe = THEMEN[p.thema].text;

	// Ohne Teaser (Titel) beginnt der Hauptteil früher und ist bei Bild 30 ganz da
	const g = p.teaser ? f : f + 100;
	const teaserRein = interpolate(f, [4, 18], [0, 1], klemm);
	const teaserRaus = interpolate(f, [54, 66], [1, 0], klemm);
	const auf = spring({frame: g - 58, fps, config: {damping: 18, stiffness: 70}});
	const oben = interpolate(g, [74, 88], [0, 1], klemm);
	const zahlRein = spring({frame: g - 80, fps, config: {damping: 13, stiffness: 120}});
	const zaehl = ausEase(interpolate(g, [80, 122], [0, 1], klemm));
	const unten = interpolate(g, [104, 118], [0, 1], klemm);
	const klein = interpolate(g, [116, 130], [0, 1], klemm);

	// Länge der längsten Zeile bestimmt die Größe: 7 Zeichen (481.256) passen bei 196 px
	const zeichen = typeof p.gross === 'number' ? p.gross.toLocaleString('de-DE').length : Math.max(...p.gross.split('\n').map((z) => [...z].reduce((n, c) => n + (c >= 'A' && c <= 'Z' ? 1.35 : 1), 0)));
	const grossSchrift = Math.min(250, Math.floor((typeof p.gross === 'number' ? 1372 : 1250) / zeichen));

	const hoch = (t: number): React.CSSProperties => ({opacity: t, transform: `translateY(${(1 - t) * 22}px)`});

	return (
		<AbsoluteFill>
			<HoloBg thema={p.thema} form={p.form} auf={auf} id={p.thema + p.form} ausblenden={p.reel} />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: '0 90px', color: farbe}}>
				<div style={{position: 'absolute', left: 90, right: 90, ...hoch(teaserRein), opacity: teaserRein * teaserRaus}}>
					<div style={{...schrift(66, 900), maxWidth: 820, margin: '0 auto', textWrap: 'balance'}}>{p.teaser}</div>
					<div style={{...schrift(30, 600, 100), letterSpacing: 0, marginTop: 22, color: 'rgba(255,255,255,0.82)'}}>{p.teaserKlein}</div>
				</div>
				<div style={{position: 'absolute', left: 70, right: 70, opacity: g > 60 ? 1 : 0}}>
					{p.logos && <LogoZeile t={oben} />}
					{p.oben && <div style={{...schrift(52, 900), ...hoch(oben)}}>{p.oben}</div>}
					<div
						style={{
							...schrift(grossSchrift, 900),
							letterSpacing: '-0.05em',
							whiteSpace: 'pre-line',
							lineHeight: 0.98,
							margin: '10px 0 6px',
							opacity: Math.min(1, zahlRein * 1.4),
							transform: `scale(${0.86 + zahlRein * 0.14})`,
							fontVariantNumeric: 'tabular-nums',
						}}
					>
						{typeof p.gross === 'number' ? Math.round(p.gross * zaehl).toLocaleString('de-DE') : p.gross}
					</div>
					{p.unten && <div style={{...schrift(62, 900), ...hoch(unten)}}>{p.unten}</div>}
					<div style={{...schrift(28, 600, 100), letterSpacing: 0, margin: '24px auto 0', maxWidth: 760, textWrap: 'balance', ...hoch(klein)}}>{p.klein}</div>
				</div>
			</AbsoluteFill>
			<AppRahmen jetztLaeuft={p.jetztLaeuft} teilen={interpolate(f, [120, 134], [0, 1], klemm)} />
		</AbsoluteFill>
	);
}
