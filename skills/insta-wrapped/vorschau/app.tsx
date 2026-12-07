// Browser-Vorschau: dieselben Slides wie im Video, abgespielt mit dem Remotion-Player, dazu der Soundtrack aus musik.mjs.
// Wird mit bauen.mjs zu einer einzigen HTML-Datei gebündelt. rechnen.mjs setzt die Daten ein.
import {Player, type PlayerRef} from '@remotion/player';
import React, {useEffect, useMemo, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {AbsoluteFill, Series} from 'remotion';
// @ts-ignore
import {erzeugeMusik, SLIDE_SEKUNDEN} from '../vorlage/musik.mjs';
import {Recap} from '../vorlage/src/Recap';
import {Story} from '../vorlage/src/Story';

type Slide = {id: string; art: 'story' | 'recap'; props: any};
type Daten = {jahr: number; handle?: string | null; slides: Slide[]};
const DATEN = (window as any).WRAPPED as Daten;
const FPS = 30;
const PRO_SLIDE = SLIDE_SEKUNDEN * FPS;
const URL_PARAM = new URLSearchParams(location.search);

const Wrapped: React.FC<{slides: Slide[]; reel: boolean}> = ({slides, reel}) => (
	<AbsoluteFill style={{background: '#1c1a1a'}}>
		<Series>
			{slides.map((s) => (
				<Series.Sequence key={s.id} durationInFrames={PRO_SLIDE}>
					<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
						<div style={{width: 1080, height: 1350, position: 'relative', overflow: 'hidden'}}>
							{s.art === 'story' ? <Story {...s.props} reel={reel} /> : <Recap {...s.props} reel={reel} />}
						</div>
					</AbsoluteFill>
				</Series.Sequence>
			))}
		</Series>
	</AbsoluteFill>
);

// ---------- Ton: Puffer einmal erzeugen, beim Abspielen ab der aktuellen Stelle starten ----------
function useTon(anzahl: number) {
	const ctx = useRef<AudioContext | null>(null);
	const puffer = useRef<AudioBuffer | null>(null);
	const quelle = useRef<AudioBufferSourceNode | null>(null);
	const lautstaerke = useRef<GainNode | null>(null);
	const [an, setAn] = useState(true);

	const vorbereiten = () => {
		if (ctx.current) return;
		const c = new AudioContext();
		const m = erzeugeMusik(anzahl, c.sampleRate);
		const b = c.createBuffer(2, m.links.length, c.sampleRate);
		b.copyToChannel(m.links, 0);
		b.copyToChannel(m.rechts, 1);
		const g = c.createGain();
		g.connect(c.destination);
		ctx.current = c;
		puffer.current = b;
		lautstaerke.current = g;
	};
	const stopp = () => {
		try {
			quelle.current?.stop();
		} catch {}
		quelle.current = null;
	};
	const start = (sekunde: number) => {
		vorbereiten();
		const c = ctx.current!;
		stopp();
		c.resume();
		const q = c.createBufferSource();
		q.buffer = puffer.current;
		q.connect(lautstaerke.current!);
		q.start(0, Math.max(0, sekunde));
		quelle.current = q;
	};
	useEffect(() => {
		if (lautstaerke.current) lautstaerke.current.gain.value = an ? 1 : 0;
	}, [an]);
	return {start, stopp, an, setAn, lautstaerke};
}

const App: React.FC = () => {
	const [reel, setReel] = useState(URL_PARAM.get('reel') === '1');
	const [aktiv, setAktiv] = useState(Math.floor(Number(URL_PARAM.get('frame') ?? 0) / PRO_SLIDE));
	const player = useRef<PlayerRef>(null);
	const slides = DATEN.slides;
	const ton = useTon(slides.length);
	const props = useMemo(() => ({slides, reel}), [slides, reel]);

	useEffect(() => {
		const p = player.current;
		if (!p) return;
		const beiPlay = () => ton.start(p.getCurrentFrame() / FPS);
		const beiPause = () => ton.stopp();
		const beiSeek = () => {
			if (p.isPlaying()) ton.start(p.getCurrentFrame() / FPS);
		};
		const beiFrame = (e: any) => setAktiv(Math.min(slides.length - 1, Math.floor(e.detail.frame / PRO_SLIDE)));
		p.addEventListener('play', beiPlay);
		p.addEventListener('pause', beiPause);
		p.addEventListener('ended', beiPause);
		p.addEventListener('seeked', beiSeek);
		p.addEventListener('frameupdate', beiFrame);
		return () => {
			p.removeEventListener('play', beiPlay);
			p.removeEventListener('pause', beiPause);
			p.removeEventListener('ended', beiPause);
			p.removeEventListener('seeked', beiSeek);
			p.removeEventListener('frameupdate', beiFrame);
		};
	}, [reel]);

	useEffect(() => {
		if (ton.lautstaerke.current) ton.lautstaerke.current.gain.value = ton.an ? 1 : 0;
	}, [ton.an]);

	const springe = (i: number) => {
		player.current?.seekTo(i * PRO_SLIDE);
		if (player.current?.isPlaying()) ton.start(i * SLIDE_SEKUNDEN);
	};

	const knopf = (aktivKnopf: boolean): React.CSSProperties => ({
		background: aktivKnopf ? '#cdf564' : 'rgba(255,255,255,0.08)',
		color: aktivKnopf ? '#111' : '#fff',
		border: 'none',
		borderRadius: 999,
		padding: '8px 16px',
		fontWeight: 700,
		cursor: 'pointer',
		fontSize: 14,
	});

	return (
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '20px 12px 32px'}}>
			<div style={{fontWeight: 800, fontSize: 20}}>Dein Instagram Wrapped {DATEN.jahr}{DATEN.handle ? ` · @${DATEN.handle}` : ''}</div>
			<div style={{display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center'}}>
				<button style={knopf(!reel)} onClick={() => setReel(false)}>Karussell 4:5</button>
				<button style={knopf(reel)} onClick={() => setReel(true)}>Reel 9:16</button>
				<button style={knopf(false)} onClick={() => ton.setAn(!ton.an)}>{ton.an ? 'Ton aus' : 'Ton an'}</button>
			</div>
			<div style={{width: '100%', maxWidth: reel ? 'calc(78vh * 9 / 16)' : 'calc(78vh * 4 / 5)'}}>
				<Player
					key={reel ? 'reel' : 'karussell'}
					ref={player}
					component={Wrapped}
					inputProps={props}
					durationInFrames={slides.length * PRO_SLIDE}
					fps={FPS}
					compositionWidth={1080}
					compositionHeight={reel ? 1920 : 1350}
					style={{width: '100%', borderRadius: 16, overflow: 'hidden'}}
					controls
					clickToPlay
					spaceKeyToPlayOrPause
					showVolumeControls={false}
					acknowledgeRemotionLicense
					initialFrame={Number(URL_PARAM.get('frame') ?? 0)}
				/>
			</div>
			<div style={{display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 640}}>
				{slides.map((s, i) => (
					<button key={s.id} style={{...knopf(i === aktiv), padding: '6px 12px'}} onClick={() => springe(i)}>
						{i + 1}
					</button>
				))}
			</div>
			<div style={{opacity: 0.6, fontSize: 13, textAlign: 'center', maxWidth: 520, lineHeight: 1.5}}>
				Ton an und auf Play. Gefällt dir alles, sag Claude „passt“. Willst du es posten, baut Claude dir daraus die Videos fürs Karussell und das Reel.
			</div>
		</div>
	);
};

createRoot(document.getElementById('app')!).render(<App />);
