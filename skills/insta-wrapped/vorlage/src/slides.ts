// Zeigt die Slides an, die scripts/rechnen.mjs fertig in daten.json geschrieben hat (Texte, Farben, Formen).
// Texte nicht hier ändern, sondern in scripts/slides.mjs des Skills, sonst stimmt die Vorschau im Chat nicht mehr.
import daten from './daten.json';
import type {RecapProps} from './Recap';
import type {StoryProps} from './Story';

export type Slide = {id: string; art: 'story'; props: StoryProps} | {id: string; art: 'recap'; props: RecapProps};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const liste = ((daten as any).slides ?? []) as Slide[];

/** Slides mit fortlaufender Nummer im Namen (01-Titel, 02-Views, …) */
export const SLIDES: Slide[] = liste.map((s, i) => ({...s, id: `${String(i + 1).padStart(2, '0')}-${s.id}`}));
