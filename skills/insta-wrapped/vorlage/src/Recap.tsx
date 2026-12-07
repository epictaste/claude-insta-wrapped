import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {HoloBg, type FormName} from './HoloBg';
import {AppRahmen, LogoZeile} from './Story';
import {schrift, THEMEN, type ThemaName} from './theme';

const klemm = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type RecapProps = {
	reel?: boolean;
	thema: ThemaName;
	form: FormName;
	teaser: string;
	teaserKlein: string;
	titel: string;
	/** Vier Kacheln: große Zahl oder kurzer Text, darunter die Einheit */
	kacheln: {wert: string; label: string}[];
	typ: string;
	/** Kleine Zeile unter dem Typ, z. B. wo man sein eigenes Wrapped bekommt */
	hinweis?: string;
	jetztLaeuft: string;
	/** Reel: Einstieg und Tempo wie bei Story */
	start?: number;
	tempo?: number;
};

/** Abschluss-Slide: Teaser, dann die stärksten Zahlen als Raster wie die Wrapped-Summary-Karte */
export function Recap(p: RecapProps) {
	const f = (p.start ?? 0) + useCurrentFrame() * (p.tempo ?? 1);
	const {fps} = useVideoConfig();
	const farbe = THEMEN[p.thema].text;
	const teaserRein = interpolate(f, [4, 18], [0, 1], klemm);
	const teaserRaus = interpolate(f, [54, 66], [1, 0], klemm);
	const auf = spring({frame: f - 58, fps, config: {damping: 18, stiffness: 70}});
	const kopf = interpolate(f, [70, 84], [0, 1], klemm);
	const hoch = (t: number): React.CSSProperties => ({opacity: t, transform: `translateY(${(1 - t) * 22}px)`});

	return (
		<AbsoluteFill>
			<HoloBg thema={p.thema} form={p.form} auf={auf} id={`recap-${p.thema}`} ausblenden={p.reel} />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', color: farbe}}>
				<div style={{position: 'absolute', left: 90, right: 90, ...hoch(teaserRein), opacity: teaserRein * teaserRaus}}>
					<div style={{...schrift(66, 900), maxWidth: 820, margin: '0 auto', textWrap: 'balance'}}>{p.teaser}</div>
					<div style={{...schrift(30, 600, 100), letterSpacing: 0, marginTop: 22, color: 'rgba(255,255,255,0.82)'}}>{p.teaserKlein}</div>
				</div>
				<div style={{position: 'absolute', left: 80, right: 80, opacity: f > 60 ? 1 : 0}}>
					<div style={{transform: 'scale(0.7)', marginBottom: -20}}>
						<LogoZeile t={kopf} />
					</div>
					<div style={{...schrift(58, 900), ...hoch(kopf)}}>{p.titel}</div>
					<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '34px 30px', marginTop: 46}}>
						{p.kacheln.map((k, i) => {
							const t = spring({frame: f - 86 - i * 6, fps, config: {damping: 14, stiffness: 120}});
							const lang = k.wert.length;
							return (
								<div key={k.label} style={{opacity: Math.min(1, t * 1.4), transform: `scale(${0.86 + t * 0.14})`}}>
									<div style={{...schrift(Math.min(104, Math.floor(620 / lang)), 900), letterSpacing: '-0.05em', height: 118, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>{k.wert}</div>
									<div style={{...schrift(28, 700, 100), letterSpacing: 0, marginTop: 6, color: 'rgba(255,255,255,0.85)'}}>{k.label}</div>
								</div>
							);
						})}
					</div>
					<div style={{...schrift(40, 900), marginTop: 48, padding: '12px 30px', borderRadius: 999, background: 'rgba(20,20,20,0.45)', display: 'inline-block', ...hoch(interpolate(f, [116, 130], [0, 1], klemm))}}>{p.typ}</div>
					{p.hinweis && (
						<div style={{marginTop: 22, ...hoch(interpolate(f, [126, 140], [0, 1], klemm))}}>
							<div style={{...schrift(26, 600, 100), letterSpacing: 0, color: 'white', background: 'rgba(20,20,20,0.6)', padding: '10px 24px', borderRadius: 999, display: 'inline-block'}}>{p.hinweis}</div>
						</div>
					)}
				</div>
			</AbsoluteFill>
			<AppRahmen jetztLaeuft={p.jetztLaeuft} teilen={interpolate(f, [120, 134], [0, 1], klemm)} />
		</AbsoluteFill>
	);
}
