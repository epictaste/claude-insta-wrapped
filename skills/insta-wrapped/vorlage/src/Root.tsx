import React from 'react';
import {Composition} from 'remotion';
import {Recap} from './Recap';
import {SLIDES} from './slides';
import {Story} from './Story';
import {FPS, H, W} from './theme';

// Jede Slide ist eine eigene Composition, 6 Sekunden, 4:5 fürs Karussell
export const RemotionRoot: React.FC = () => (
	<>
		{SLIDES.map((s) =>
			s.art === 'story' ? (
				<Composition key={s.id} id={s.id} component={Story} durationInFrames={180} fps={FPS} width={W} height={H} defaultProps={s.props} />
			) : (
				<Composition key={s.id} id={s.id} component={Recap} durationInFrames={180} fps={FPS} width={W} height={H} defaultProps={s.props} />
			),
		)}
	</>
);
