// Database dei giochi in src/lib/games.json: { title, appid, year }.
// La copertina usa la library art di Steam (CDN pubblico stabile);
// `year` = anno della prima uscita originale del gioco.
import raw from './games.json';

export const games = raw.map((g) => ({
	...g,
	cover: `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/library_600x900.jpg`
}));

export const MIN_YEAR = 1980;
export const MAX_YEAR = 2026;

// Pesca un gioco a caso, evitando l'ultimo mostrato.
export function pickGame(excludeIndex = -1) {
	if (games.length === 1) return 0;
	let i;
	do {
		i = Math.floor(Math.random() * games.length);
	} while (i === excludeIndex);
	return i;
}
