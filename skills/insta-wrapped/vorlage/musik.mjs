// Erzeugt den Soundtrack fürs Reel und für die Browser-Vorschau, komplett per Code.
// Keine Musikdatei, keine Samples, also keine Rechte-Frage. Derselbe Code läuft in Node (reel.mjs) und im Browser.
// 120 BPM: ein Takt = 2 s, eine Slide = 6 s = 3 Takte. Jeder Slide-Wechsel fällt auf eine Eins.

const BPM = 120;
const SCHLAG = 60 / BPM; // 0,5 s
const TAKT = SCHLAG * 4; // 2 s
export const SLIDE_SEKUNDEN = 6;

// Am – F – C – G, als MIDI-Noten
const AKKORDE = [
	[57, 60, 64],
	[53, 57, 60],
	[48, 52, 55],
	[55, 59, 62],
];
const BASS = [45, 41, 48, 43];
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);

function zufall(saat) {
	let a = saat >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/**
 * @param {number | number[]} slides Anzahl Slides (je 6 s) oder Sekunden je Slide, am besten Vielfache eines Takts (2 s)
 * @param {number} [sr]
 * @returns {{links: Float32Array, rechts: Float32Array, sr: number}}
 */
export function erzeugeMusik(slides, sr = 44100) {
	const dauern = Array.isArray(slides) ? slides : Array(Math.max(1, slides)).fill(SLIDE_SEKUNDEN);
	const n = dauern.length;
	const starts = dauern.map((_, i) => dauern.slice(0, i).reduce((a, b) => a + b, 0));
	const dauer = dauern.reduce((a, b) => a + b, 0);
	const slideBei = (t) => {
		let k = 0;
		for (let i = 0; i < n; i++) if (t + 1e-6 >= starts[i]) k = i;
		return k;
	};
	const len = Math.ceil(dauer * sr);
	const L = new Float32Array(len);
	const R = new Float32Array(len);
	const rnd = zufall(2026);

	const mix = (t0, dauerS, fn, pan = 0, gain = 1) => {
		const s0 = Math.floor(t0 * sr);
		const sn = Math.min(len - s0, Math.floor(dauerS * sr));
		const gl = gain * Math.min(1, 1 - pan);
		const gr = gain * Math.min(1, 1 + pan);
		for (let i = 0; i < sn; i++) {
			const v = fn(i / sr, i);
			L[s0 + i] += v * gl;
			R[s0 + i] += v * gr;
		}
	};

	const kick = (t, g = 1) =>
		mix(t, 0.45, (x) => {
			const f = 45 + 110 * Math.exp(-x * 28);
			const phase = 2 * Math.PI * (45 * x + (110 / 28) * (1 - Math.exp(-x * 28)));
			return Math.sin(phase) * Math.exp(-x * 9) * 0.55 * (f > 0 ? 1 : 0);
		}, 0, g);

	const hat = (t, g = 1, pan = 0.25) => {
		let lp = 0;
		mix(t, 0.08, (x) => {
			const w = rnd() * 2 - 1;
			lp += 0.6 * (w - lp);
			return (w - lp) * Math.exp(-x * 45) * 0.32;
		}, pan, g);
	};

	const clap = (t, g = 1) => {
		let lp = 0, hp = 0;
		mix(t, 0.3, (x) => {
			const w = rnd() * 2 - 1;
			lp += 0.35 * (w - lp);
			hp = lp - hp * 0.0;
			const burst = x < 0.03 ? (Math.floor(x / 0.01) % 2 === 0 ? 1 : 0.4) : 1;
			return hp * burst * Math.exp(-x * 14) * 0.45;
		}, -0.1, g);
	};

	const bass = (t, note, d, g = 1) => {
		const f = hz(note);
		let lp = 0;
		mix(t, d, (x) => {
			const saw = 2 * ((x * f) % 1) - 1;
			lp += 0.12 * (saw - lp);
			const env = Math.min(1, x / 0.005) * Math.exp(-x * 3.5);
			return (lp * 0.9 + Math.sin(2 * Math.PI * f * x) * 0.4) * env * 0.28;
		}, 0, g);
	};

	const pad = (t, noten, d, g = 1) => {
		for (const note of noten) {
			for (const verstimmung of [-0.08, 0.08]) {
				const f = hz(note) * Math.pow(2, verstimmung / 12);
				let lp = 0;
				const pan = verstimmung < 0 ? -0.5 : 0.5;
				mix(t, d, (x) => {
					const saw = 2 * ((x * f) % 1) - 1;
					lp += 0.16 * (saw - lp);
					const env = Math.min(1, x / 0.6) * Math.min(1, (d - x) / 0.4);
					return lp * env * 0.075;
				}, pan, g);
			}
		}
	};

	const pluck = (t, note, g = 1, pan = 0) => {
		const f = hz(note);
		mix(t, 0.4, (x) => {
			const tri = 1 - 4 * Math.abs(((x * f) % 1) - 0.5);
			return tri * Math.exp(-x * 7) * 0.34;
		}, pan, g);
		// Echo auf drei Achtel, abwechselnd links und rechts
		for (let k = 1; k <= 3; k++) {
			const te = t + k * SCHLAG * 0.75;
			mix(te, 0.4, (x) => {
				const tri = 1 - 4 * Math.abs(((x * f) % 1) - 0.5);
				return tri * Math.exp(-x * 7) * 0.34 * Math.pow(0.4, k);
			}, k % 2 ? -0.7 : 0.7, g);
		}
	};

	const glocke = (t, note, g = 1) => {
		const f = hz(note);
		mix(t, 1.2, (x) => [1, 2.01, 3.98].reduce((a, m, i) => a + Math.sin(2 * Math.PI * f * m * x) * Math.exp(-x * (3 + i * 3)) / (i + 1), 0) * 0.09, 0.3, g);
	};

	const riser = (t, d) => {
		let lp = 0;
		mix(t, d, (x) => {
			const w = rnd() * 2 - 1;
			const c = 0.02 + 0.5 * (x / d);
			lp += c * (w - lp);
			return lp * Math.pow(x / d, 2) * 0.35;
		}, 0, 1);
	};

	const einschlag = (t) => {
		kick(t, 1.2);
		let lp = 0;
		mix(t, 1.4, (x) => {
			const w = rnd() * 2 - 1;
			lp += 0.5 * (w - lp);
			return (w - lp) * Math.exp(-x * 3.2) * 0.18;
		}, 0, 1);
	};

	const takte = Math.ceil(dauer / TAKT);
	for (let takt = 0; takt < takte; takt++) {
		const t0 = takt * TAKT;
		const slide = slideBei(t0);
		const letzte = slide === n - 1;
		const energie = slide === 0 ? 1 : letzte ? 4 : 3;
		const akkord = AKKORDE[takt % 4];

		pad(t0, akkord, TAKT + 0.3, energie >= 3 ? 1.1 : 1);
		for (let s = 0; s < 16; s++) {
			const t = t0 + (s * SCHLAG) / 4;
			if (s % 2 === 0) pluck(t, akkord[(s / 2) % akkord.length] + 12, energie >= 3 ? 1 : 0.7, s % 4 === 0 ? -0.2 : 0.2);
			if (energie >= 3) {
				if (s % 4 === 0) kick(t);
				if (s === 4 || s === 12) clap(t);
				if (s % 4 === 2) hat(t);
				if ([0, 3, 6, 8, 11, 14].includes(s)) bass(t, BASS[takt % 4], SCHLAG * 0.8);
			}
			if (energie >= 4 && s % 2 === 1) hat(t, 0.5, -0.3);
			if (energie >= 3 && (s === 0 || s === 6 || s === 10)) glocke(t, akkord[[0, 6, 10].indexOf(s)] + 24);
		}
		if (slide > 0 && Math.abs(t0 - starts[slide]) < 1e-6) einschlag(t0);
	}
	// Vor dem ersten Drop zieht ein Rauschen hoch
	if (n > 1) riser(Math.max(0, starts[1] - TAKT), Math.min(TAKT, starts[1]));

	// Ende ausblenden, sanft begrenzen, Spitze auf etwa -1 dB
	const aus = Math.min(len, Math.floor(1.5 * sr));
	for (let i = 0; i < aus; i++) {
		const g = i / aus;
		L[len - 1 - i] *= g;
		R[len - 1 - i] *= g;
	}
	let spitze = 0;
	for (let i = 0; i < len; i++) {
		L[i] = Math.tanh(L[i] * 1.2);
		R[i] = Math.tanh(R[i] * 1.2);
		spitze = Math.max(spitze, Math.abs(L[i]), Math.abs(R[i]));
	}
	const norm = spitze > 0 ? 0.72 / spitze : 1;
	for (let i = 0; i < len; i++) {
		L[i] *= norm;
		R[i] *= norm;
	}
	return {links: L, rechts: R, sr};
}

/** 16-Bit-WAV, Stereo */
export function alsWav({links, rechts, sr}) {
	const len = links.length;
	const buf = new ArrayBuffer(44 + len * 4);
	const v = new DataView(buf);
	const txt = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
	txt(0, 'RIFF');
	v.setUint32(4, 36 + len * 4, true);
	txt(8, 'WAVE');
	txt(12, 'fmt ');
	v.setUint32(16, 16, true);
	v.setUint16(20, 1, true);
	v.setUint16(22, 2, true);
	v.setUint32(24, sr, true);
	v.setUint32(28, sr * 4, true);
	v.setUint16(32, 4, true);
	v.setUint16(34, 16, true);
	txt(36, 'data');
	v.setUint32(40, len * 4, true);
	for (let i = 0; i < len; i++) {
		v.setInt16(44 + i * 4, Math.max(-1, Math.min(1, links[i])) * 32767, true);
		v.setInt16(46 + i * 4, Math.max(-1, Math.min(1, rechts[i])) * 32767, true);
	}
	return new Uint8Array(buf);
}
