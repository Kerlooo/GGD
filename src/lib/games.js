// Dataset di videogiochi. La copertina usa la library art di Steam (CDN pubblico stabile).
// `year` = anno della prima uscita del gioco.
const raw = [
	{ title: 'Half-Life 2', appid: 220, year: 2004 },
	{ title: 'Portal', appid: 400, year: 2007 },
	{ title: 'Portal 2', appid: 620, year: 2011 },
	{ title: 'Team Fortress 2', appid: 440, year: 2007 },
	{ title: 'Left 4 Dead 2', appid: 550, year: 2009 },
	{ title: 'Counter-Strike: Global Offensive', appid: 730, year: 2012 },
	{ title: 'Dota 2', appid: 570, year: 2013 },
	{ title: 'The Witcher 2: Assassins of Kings', appid: 20920, year: 2011 },
	{ title: 'The Witcher 3: Wild Hunt', appid: 292030, year: 2015 },
	{ title: 'Grand Theft Auto V', appid: 271590, year: 2013 },
	{ title: 'The Elder Scrolls V: Skyrim', appid: 72850, year: 2011 },
	{ title: 'Dark Souls III', appid: 374320, year: 2016 },
	{ title: 'DOOM', appid: 379720, year: 2016 },
	{ title: 'Cyberpunk 2077', appid: 1091500, year: 2020 },
	{ title: 'Red Dead Redemption 2', appid: 1174180, year: 2018 },
	{ title: 'Hades', appid: 1145360, year: 2020 },
	{ title: 'Hollow Knight', appid: 367520, year: 2017 },
	{ title: 'Stardew Valley', appid: 413150, year: 2016 },
	{ title: 'Terraria', appid: 105600, year: 2011 },
	{ title: 'Elden Ring', appid: 1245620, year: 2022 },
	{ title: 'Sekiro: Shadows Die Twice', appid: 814380, year: 2019 },
	{ title: 'Celeste', appid: 504230, year: 2018 },
	{ title: 'Disco Elysium', appid: 632470, year: 2019 },
	{ title: "Baldur's Gate 3", appid: 1086940, year: 2023 },
	{ title: 'God of War', appid: 1593500, year: 2018 },
	{ title: 'Resident Evil 2', appid: 883710, year: 2019 },
	{ title: 'Death Stranding', appid: 1190460, year: 2019 },
	{ title: "Sid Meier's Civilization V", appid: 8930, year: 2010 },
	{ title: "Sid Meier's Civilization VI", appid: 289070, year: 2016 },
	{ title: 'Borderlands 2', appid: 49520, year: 2012 },
	{ title: 'Fallout 4', appid: 377160, year: 2015 },
	{ title: 'Subnautica', appid: 264710, year: 2018 },
	{ title: 'Among Us', appid: 945360, year: 2018 },
	{ title: 'Cuphead', appid: 268910, year: 2017 }
];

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
