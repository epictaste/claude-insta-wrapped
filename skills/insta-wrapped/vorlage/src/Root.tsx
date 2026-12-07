import React from 'react';
import {AbsoluteFill, Composition, Series} from 'remotion';
import {Recap} from './Recap';
import {SLIDES} from './slides';
import {Story} from './Story';
import {FPS, H, W} from './theme';

type Zeit = {start: number; tempo: number};
const SlideInhalt: React.FC<{s: (typeof SLIDES)[number]; zeit: Zeit}> = ({s, zeit}) =>
	s.art === 'story' ? <Story {...s.props} {...zeit} reel /> : <Recap {...s.props} {...zeit} reel />;

/** Reel ist kürzer als das Karussell: erste Slide 2 s, jede weitere 4 s, Ablauf 1,5-fach. Passt zu reel.mjs (Musik). */
const REEL_BILDER = SLIDES.map((_, i) => (i === 0 ? 60 : 120));
const reelZeit = (s: (typeof SLIDES)[number], i: number): Zeit =>
	// Die erste Slide steigt direkt beim Hauptteil ein, ohne Teaser-Satz
	i === 0 ? {start: s.props.teaser ? 62 : -40, tempo: 1.5} : {start: 0, tempo: 1.5};

/** Reel-Fassung: alle Slides hintereinander, 9:16, die 4:5-Slide mittig auf dem dunklen Hintergrund */
const Reel: React.FC = () => (
	<AbsoluteFill style={{background: '#1c1a1a'}}>
		<Series>
			{SLIDES.map((s, i) => (
				<Series.Sequence key={s.id} durationInFrames={REEL_BILDER[i]}>
					<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
						<div style={{width: W, height: H, position: 'relative', overflow: 'hidden'}}>
							<SlideInhalt s={s} zeit={reelZeit(s, i)} />
						</div>
					</AbsoluteFill>
				</Series.Sequence>
			))}
		</Series>
	</AbsoluteFill>
);

/** Übersicht: alle Slides im Raster, als Standbild bei Frame 170 (npm run uebersicht), zum Prüfen und Herzeigen */
const SPALTEN = 4;
const KACHEL_B = 340;
const KACHEL_H = Math.round((KACHEL_B * H) / W);
const LUECKE = 24;
const zeilen = Math.max(1, Math.ceil(SLIDES.length / SPALTEN));
const UEB_B = SPALTEN * KACHEL_B + (SPALTEN + 1) * LUECKE;
const UEB_H = zeilen * KACHEL_H + (zeilen + 1) * LUECKE;

const Uebersicht: React.FC = () => (
	<AbsoluteFill style={{background: '#1c1a1a'}}>
		{SLIDES.map((s, i) => (
			<div
				key={s.id}
				style={{
					position: 'absolute',
					left: LUECKE + (i % SPALTEN) * (KACHEL_B + LUECKE),
					top: LUECKE + Math.floor(i / SPALTEN) * (KACHEL_H + LUECKE),
					width: KACHEL_B,
					height: KACHEL_H,
					overflow: 'hidden',
					borderRadius: 14,
				}}
			>
				<div style={{width: W, height: H, transform: `scale(${KACHEL_B / W})`, transformOrigin: 'top left', position: 'relative'}}>
					{s.art === 'story' ? <Story {...s.props} /> : <Recap {...s.props} />}
				</div>
				<div style={{position: 'absolute', left: 10, top: 10, background: 'rgba(20,20,20,0.75)', color: '#fff', fontFamily: 'sans-serif', fontWeight: 700, fontSize: 22, borderRadius: 999, padding: '4px 12px'}}>{i + 1}</div>
			</div>
		))}
	</AbsoluteFill>
);

// Jede Slide ist eine eigene Composition, 6 Sekunden, 4:5 fürs Karussell. Dazu "Reel": alles hintereinander in 9:16, kürzer (2 s + je 4 s).
export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Uebersicht" component={Uebersicht} durationInFrames={180} fps={FPS} width={UEB_B} height={UEB_H} />
		<Composition id="Reel" component={Reel} durationInFrames={REEL_BILDER.reduce((a, b) => a + b, 0)} fps={FPS} width={1080} height={1920} />
		{SLIDES.map((s) =>
			s.art === 'story' ? (
				<Composition key={s.id} id={s.id} component={Story} durationInFrames={180} fps={FPS} width={W} height={H} defaultProps={s.props} />
			) : (
				<Composition key={s.id} id={s.id} component={Recap} durationInFrames={180} fps={FPS} width={W} height={H} defaultProps={s.props} />
			),
		)}
	</>
);
