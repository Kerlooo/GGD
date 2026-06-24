import adapter from '@sveltejs/adapter-static';

// Su GitHub Pages il sito vive in una sottocartella (es. /GGD).
// BASE_PATH viene impostato dal workflow di deploy; in locale resta vuoto.
const base = process.env.BASE_PATH ?? '';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		adapter: adapter({ fallback: '200.html' }),
		paths: { base }
	}
};

export default config;
