import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BG, H, THEMEN, type ThemaName, W} from './theme';

// Holo-Formen wie in den Wrapped-2026-Stories: weiße Formen werden stark weichgezeichnet,
// die Helligkeit wird dann auf Farbbänder gelegt (Halo außen, heller Kern innen).

export type FormName = 'band' | 'wellen' | 'ringe';

interface HoloProps {
	/** Reel-Fassung: Formen laufen oben und unten weich aus, statt an der 4:5-Kante hart zu enden */
	ausblenden?: boolean;
	thema: ThemaName;
	form: FormName;
	/** 0 = Formen klein am Rand (Teaser), 1 = volle Größe (Auflösung) */
	auf: number;
	id: string;
}

const tabelle = (stopps: [number, number, number][], kanal: 0 | 1 | 2): string =>
	stopps.map((s) => s[kanal].toFixed(3)).join(' ');

function Band({f, auf}: {f: number; auf: number}) {
	const w = (a: number, b: number) => Math.sin(f / a) * b;
	const dy = (1 - auf) * 380;
	const breite = 70 + auf * 90;
	return (
		<g transform={`translate(0 ${dy})`}>
			<path
				d={`M -200 ${1330 + w(40, 30)} C 250 ${1170 + w(33, 60)}, 650 ${1230 + w(47, 50)}, 1280 ${930 + w(29, 70)}`}
				stroke="white"
				strokeWidth={breite}
				fill="none"
			/>
			<path
				d={`M -150 ${1520 + w(37, 40)} C 400 ${1380 + w(25, 50)}, 800 ${1420 + w(44, 40)}, 1300 ${1200 + w(31, 60)}`}
				stroke="white"
				strokeWidth={breite * 0.55}
				fill="none"
			/>
			<path
				d={`M -260 ${-40 - dy * 1.6 + w(52, 30)} C 150 ${120 - dy + w(36, 40)}, 420 ${-30 + w(41, 30)}, 700 ${-260 + w(45, 40)}`}
				stroke="white"
				strokeWidth={breite * 0.7}
				fill="none"
			/>
		</g>
	);
}

function Wellen({f, auf}: {f: number; auf: number}) {
	// Mondsicheln wie im Original: zur Bildmitte hin kleiner, Bauch zeigt zur Mitte
	const s = 0.7 + auf * 0.3;
	const sicheln = [
		{y: 40, rx: 600, ry: 170},
		{y: 225, rx: 430, ry: 110},
		{y: 360, rx: 260, ry: 62},
	];
	const gruppe = (unten: boolean) =>
		sicheln.map((k, i) => {
			const puls = Math.sin(f / 18 - i * 0.9) * 10;
			const y0 = (k.y + puls) * (0.75 + auf * 0.25) - (1 - auf) * 140;
			const y = unten ? H - y0 : y0;
			const versatz = k.ry * 0.62 * (unten ? 1 : -1);
			return (
				<g key={`${unten}-${i}`}>
					<mask id={`sichel-${unten ? 'u' : 'o'}-${i}`} maskUnits="userSpaceOnUse" x={-300} y={-300} width={W + 600} height={H + 600}>
						<rect x={-300} y={-300} width={W + 600} height={H + 600} fill="white" />
						<ellipse cx={540} cy={y + versatz} rx={k.rx * s * 1.04} ry={k.ry * s} fill="black" />
					</mask>
					<ellipse cx={540} cy={y} rx={k.rx * s} ry={k.ry * s} fill="white" mask={`url(#sichel-${unten ? 'u' : 'o'}-${i})`} />
				</g>
			);
		});
	return (
		<g>
			{gruppe(false)}
			{gruppe(true)}
		</g>
	);
}

function Ringe({f, auf}: {f: number; auf: number}) {
	// Ovale oben rechts, Band unten links: die Mitte bleibt frei für den Text
	const s = 0.6 + auf * 0.4;
	const kreis = (cx: number, cy: number, rx: number, ph: number) => (
		<ellipse
			cx={cx + Math.sin(f / 30 + ph) * 20}
			cy={cy + Math.cos(f / 36 + ph) * 14 - (1 - auf) * 120}
			rx={rx * s}
			ry={rx * 0.62 * s}
			stroke="white"
			strokeWidth={58 * s}
			fill="none"
		/>
	);
	const dy = (1 - auf) * 260;
	return (
		<g>
			{kreis(820, 40, 230, 0)}
			{kreis(560, 170, 140, 1.3)}
			<path
				d={`M -200 ${1000 + dy + Math.sin(f / 40) * 30} C 150 ${1080 + dy}, 380 ${1240 + dy}, 560 ${1520 + dy + Math.cos(f / 33) * 30}`}
				stroke="white"
				strokeWidth={110 * s}
				fill="none"
			/>
		</g>
	);
}

/** Bewegter Holo-Hintergrund pro Slide. */
export function HoloBg({thema, form, auf, id, ausblenden}: HoloProps) {
	const f = useCurrentFrame();
	const {stopps} = THEMEN[thema];
	const fid = `holo-${id}`;
	return (
		<AbsoluteFill style={{backgroundColor: BG}}>
			<svg
				width={W}
				height={H}
				viewBox={`0 0 ${W} ${H}`}
				style={{position: 'absolute', ...(ausblenden ? {maskImage: 'linear-gradient(to bottom, transparent 0, black 160px, black calc(100% - 160px), transparent 100%)'} : {})}}
			>
				<defs>
					<filter id={fid} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
						<feGaussianBlur stdDeviation={26} result="b" />
						<feComponentTransfer in="b">
							<feFuncR type="table" tableValues={tabelle(stopps, 0)} />
							<feFuncG type="table" tableValues={tabelle(stopps, 1)} />
							<feFuncB type="table" tableValues={tabelle(stopps, 2)} />
						</feComponentTransfer>
					</filter>
				</defs>
				<g filter={`url(#${fid})`}>
					<rect x={-300} y={-300} width={W + 600} height={H + 600} fill="black" />
					{form === 'band' && <Band f={f} auf={auf} />}
					{form === 'wellen' && <Wellen f={f} auf={auf} />}
					{form === 'ringe' && <Ringe f={f} auf={auf} />}
				</g>
			</svg>
		</AbsoluteFill>
	);
}
