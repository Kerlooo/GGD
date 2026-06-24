import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// JSON file where the leaderboard is persisted (project root).
const __dirname = dirname(fileURLToPath(import.meta.url));
const FILE = join(__dirname, '..', '..', '..', 'leaderboard.json');
const MAX_ENTRIES = 100;

async function readAll() {
	try {
		const txt = await readFile(FILE, 'utf-8');
		const data = JSON.parse(txt);
		return Array.isArray(data) ? data : [];
	} catch (err) {
		if (err.code === 'ENOENT') return [];
		throw err;
	}
}

async function writeAll(list) {
	await mkdir(dirname(FILE), { recursive: true });
	await writeFile(FILE, JSON.stringify(list, null, 2), 'utf-8');
}

// Keep only the best score per player (case-insensitive name), sorted desc.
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

// Returns the leaderboard, deduplicated and sorted by score desc.
export async function getLeaderboard() {
	return collapse(await readAll());
}

// Adds a score, keeps only the player's best, returns the updated leaderboard.
export async function addScore(name, score) {
	const clean = String(name || 'Anonymous').trim().slice(0, 20) || 'Anonymous';
	const s = Math.max(0, Math.floor(Number(score) || 0));
	const list = collapse(await readAll());
	list.push({ name: clean, score: s, date: Date.now() });
	const merged = collapse(list);
	await writeAll(merged);
	return merged;
}
