import { json, error } from '@sveltejs/kit';
import { getLeaderboard, addScore } from '$lib/server/leaderboard.js';

export async function GET() {
	return json(await getLeaderboard());
}

export async function POST({ request }) {
	let body;
	try {
		body = await request.json();
	} catch {
		throw error(400, 'Invalid JSON');
	}
	const { name, score } = body ?? {};
	if (typeof score !== 'number' || !Number.isFinite(score)) {
		throw error(400, 'Missing or invalid score');
	}
	const list = await addScore(name, score);
	return json(list);
}
