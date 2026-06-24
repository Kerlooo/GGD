// Classifica locale, salvata nel browser (sito statico: niente server).
// Stessa forma dei dati del vecchio server: { name, score, date }.
import { browser } from '$app/environment';

const KEY = 'ggd.leaderboard';
const MAX_ENTRIES = 100;

function read() {
	if (!browser) return [];
	try {
		const data = JSON.parse(localStorage.getItem(KEY) ?? '[]');
		return Array.isArray(data) ? data : [];
	} catch {
		return [];
	}
}

function write(list) {
	if (!browser) return;
	try {
		localStorage.setItem(KEY, JSON.stringify(list));
	} catch {
		// storage pieno o disabilitato: ignora
	}
}

// Tiene solo il punteggio migliore per nome (case-insensitive), ordina desc.
function collapse(list) {
	const best = new Map();
	for (const e of list) {
		const name = String(e?.name ?? '').trim();
		if (!name) continue;
		const score = Math.max(0, Math.floor(Number(e?.score) || 0));
		const date = Number(e?.date) || 0;
		const key = name.toLowerCase();
		const prev = best.get(key);
		if (!prev || score > prev.score || (score === prev.score && date < prev.date)) {
			best.set(key, { name, score, date });
		}
	}
	return [...best.values()]
		.sort((a, b) => b.score - a.score || a.date - b.date)
		.slice(0, MAX_ENTRIES);
}

// Classifica corrente, deduplicata e ordinata per punteggio desc.
export function getLeaderboard() {
	return collapse(read());
}

// Aggiunge un punteggio, tiene solo il migliore del giocatore, ritorna la classifica.
export function addScore(name, score) {
	const clean = String(name || 'Anonymous').trim().slice(0, 20) || 'Anonymous';
	const s = Math.max(0, Math.floor(Number(score) || 0));
	const list = collapse(read());
	list.push({ name: clean, score: s, date: Date.now() });
	const merged = collapse(list);
	write(merged);
	return merged;
}
