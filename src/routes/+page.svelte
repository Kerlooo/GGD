<script>
	import { onMount } from 'svelte';
	import { fly, scale, fade } from 'svelte/transition';
	import { games, pickGame, MIN_YEAR, MAX_YEAR } from '$lib/games.js';
	import Leaderboard from '$lib/Leaderboard.svelte';

	// Fasi: 'home' | 'playing' | 'lost'
	let phase = 'home';

	let playerName = '';
	let streak = 0;
	let currentIndex = -1;
	let guess = Math.round((MIN_YEAR + MAX_YEAR) / 2);
	let coverLoaded = false;
	let coverError = false;

	// 'guessing' = sto scegliendo | 'correct' = ho indovinato, mostro il banner
	let roundState = 'guessing';

	let leaderboard = [];
	let submitting = false;

	// Rispetto reduced-motion anche per le transition JS di Svelte.
	let reduced = false;
	onMount(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		reduced = mq.matches;
		const on = () => (reduced = mq.matches);
		mq.addEventListener('change', on);
		return () => mq.removeEventListener('change', on);
	});
	const d = (ms) => (reduced ? 0 : ms);

	// Tacche per decade sotto lo slider (1980 → 2020).
	const decades = [];
	for (let y = Math.ceil(MIN_YEAR / 10) * 10; y <= MAX_YEAR; y += 10) decades.push(y);

	$: game = currentIndex >= 0 ? games[currentIndex] : null;
	$: pct = ((guess - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100;

	function loadNextGame() {
		currentIndex = pickGame(currentIndex);
		guess = Math.round((MIN_YEAR + MAX_YEAR) / 2);
		coverLoaded = false;
		coverError = false;
		roundState = 'guessing';
	}

	function startGame() {
		if (!playerName.trim()) return;
		streak = 0;
		loadNextGame();
		phase = 'playing';
	}

	async function check() {
		if (!game || roundState !== 'guessing') return;
		if (guess === game.year) {
			streak += 1;
			roundState = 'correct';
		} else {
			await endGame();
		}
	}

	function nextGame() {
		loadNextGame();
	}

	async function endGame() {
		phase = 'lost';
		await submitScore();
	}

	async function submitScore() {
		submitting = true;
		try {
			const res = await fetch('/api/leaderboard', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ name: playerName.trim(), score: streak })
			});
			if (res.ok) leaderboard = await res.json();
			else leaderboard = await fetchLeaderboard();
		} catch {
			leaderboard = await fetchLeaderboard();
		} finally {
			submitting = false;
		}
	}

	async function fetchLeaderboard() {
		try {
			const res = await fetch('/api/leaderboard');
			return res.ok ? await res.json() : [];
		} catch {
			return [];
		}
	}

	function playAgain() {
		streak = 0;
		loadNextGame();
		phase = 'playing';
	}

	function changeName() {
		phase = 'home';
	}

	function onKey(e) {
		if (e.key !== 'Enter') return;
		if (phase === 'playing' && roundState === 'guessing') check();
		else if (phase === 'playing' && roundState === 'correct') nextGame();
	}
</script>

<svelte:window on:keydown={onKey} />

<main>
	{#if phase === 'home'}
		<section class="panel home" in:fly={{ y: d(24), duration: d(500) }}>
			<h1 class="logo" aria-label="GGD">
				<span class="l-blue">G</span><span class="l-coral">G</span><span class="l-gold">D</span>
			</h1>
			<p class="tagline">Guess&nbsp;the&nbsp;Game&nbsp;Date</p>
			<p class="desc">
				We show a game's cover. You call the year it dropped. Nail it and your
				<strong>streak</strong> climbs — miss once and it's <strong>game over</strong>.
			</p>
			<form on:submit|preventDefault={startGame}>
				<label class="field">
					<span class="field-label">Player</span>
					<input
						type="text"
						placeholder="Enter your name"
						bind:value={playerName}
						maxlength="20"
						autocomplete="off"
						spellcheck="false"
					/>
				</label>
				<button class="btn btn-blue" type="submit" disabled={!playerName.trim()}>Start</button>
			</form>
		</section>
	{:else if phase === 'playing'}
		<section class="play">
			<header class="hud">
				<span class="hud-chip player" title={playerName}>{playerName}</span>
				<span class="hud-chip streak">
					<span class="streak-label">Streak</span>
					{#key streak}
						<b class="streak-num" class:pop={streak > 0}>{streak}</b>
					{/key}
				</span>
			</header>

			<div class="stage">
				<span class="stage-tag">?</span>
				<div class="cover-frame">
					{#key currentIndex}
						<div class="cover-slot" in:scale={{ start: 0.92, opacity: 0, duration: d(420), delay: d(60) }}>
							{#if game}
								{#if !coverError}
									<img
										class="cover"
										class:loaded={coverLoaded}
										src={game.cover}
										alt="Cover art of the game you're guessing"
										on:load={() => (coverLoaded = true)}
										on:error={() => (coverError = true)}
									/>
								{/if}
								{#if coverError}
									<div class="cover fallback">
										<span class="fallback-title">{game.title}</span>
										<small>cover unavailable — guess anyway</small>
									</div>
								{/if}
								{#if !coverLoaded && !coverError}
									<div class="cover skeleton" aria-hidden="true"></div>
								{/if}
							{/if}
						</div>
					{/key}
				</div>
			</div>

			{#if roundState === 'correct'}
				<div class="result good" role="status" in:scale={{ start: reduced ? 1 : 1.25, duration: d(360) }}>
					<span class="result-mark">✓</span>
					<span class="result-text">Nailed it — it dropped in <b>{game.year}</b></span>
				</div>
				<button class="btn btn-blue wide" on:click={nextGame}>Next cover →</button>
			{:else}
				<div class="readout">
					<span class="readout-label">Your call</span>
					<div class="year" aria-live="polite">{guess}</div>
				</div>
				<div class="slider-wrap" style="--pct: {pct}%">
					<input
						class="slider"
						type="range"
						min={MIN_YEAR}
						max={MAX_YEAR}
						step="1"
						bind:value={guess}
						aria-label="Release year guess"
						aria-valuetext={String(guess)}
					/>
					<div class="ticks" aria-hidden="true">
						{#each decades as yr}
							<span class="tick" style="left: {((yr - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100}%"></span>
						{/each}
					</div>
					<div class="range-ends">
						<span>{MIN_YEAR}</span>
						<span>{MAX_YEAR}</span>
					</div>
				</div>
				<button class="btn btn-coral wide" on:click={check}>Check</button>
			{/if}
		</section>
	{:else if phase === 'lost'}
		<section class="lost">
			<div class="panel lost-card" in:scale={{ start: reduced ? 1 : 0.94, duration: d(420) }}>
				<h1 class="game-over" class:shake={!reduced}>Game Over</h1>
				<p class="lost-msg">
					{#if game}It dropped in <b class="hl">{game.year}</b>.<br />{/if}
					You called <b class="hl">{streak}</b> {streak === 1 ? 'cover' : 'covers'} in a row.
				</p>
				<div class="lost-actions">
					<button class="btn btn-blue" on:click={playAgain}>Play again</button>
					<button class="btn btn-ghost" on:click={changeName}>New name</button>
				</div>
			</div>
			{#if submitting}
				<p class="saving" in:fade>Saving your run…</p>
			{/if}
			<Leaderboard entries={leaderboard} highlightName={playerName.trim()} />
		</section>
	{/if}
</main>

<style>
	main {
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: clamp(1.25rem, 4vw, 3rem) 1.25rem;
		gap: clamp(1.25rem, 3vw, 2rem);
	}

	/* ── Shared panel: a bold printed flyer ─────────────────────── */
	.panel {
		background: var(--paper-2);
		border: var(--border-heavy) solid var(--ink);
		border-radius: var(--radius);
		box-shadow: var(--off-lg) var(--blue);
	}

	/* ── HOME ───────────────────────────────────────────────────── */
	.home {
		width: min(460px, 100%);
		padding: clamp(1.75rem, 5vw, 2.75rem);
		text-align: center;
	}
	.logo {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 900;
		font-size: clamp(4.5rem, 22vw, 6rem);
		line-height: 0.82;
		letter-spacing: -0.02em;
		display: flex;
		justify-content: center;
	}
	.logo span {
		display: inline-block;
	}
	.l-blue {
		color: var(--blue);
	}
	.l-coral {
		color: var(--coral);
	}
	.l-gold {
		color: var(--gold-deep);
	}
	.tagline {
		margin: 0.6rem 0 1.25rem;
		font-family: var(--font-display);
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.14em;
		font-size: clamp(0.95rem, 3.5vw, 1.15rem);
		color: var(--ink);
	}
	.desc {
		color: var(--ink-soft);
		line-height: 1.55;
		margin: 0 auto 1.75rem;
		max-width: 34ch;
		font-size: 1rem;
		text-wrap: pretty;
	}
	.desc strong {
		color: var(--coral-deep);
		font-weight: 700;
	}
	form {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		text-align: left;
	}
	.field-label,
	.readout-label,
	.streak-label,
	.field {
		font-family: var(--font-display);
		text-transform: uppercase;
		letter-spacing: 0.1em;
		font-weight: 700;
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}
	.field-label {
		font-size: 0.72rem;
		color: var(--muted);
	}
	input[type='text'] {
		width: 100%;
		padding: 0.85rem 1rem;
		font-family: var(--font-body);
		font-size: 1.05rem;
		font-weight: 600;
		border-radius: var(--radius);
		border: var(--border) solid var(--ink);
		background: var(--paper-2);
		color: var(--ink);
		outline: none;
		transition: box-shadow 0.12s var(--ease);
	}
	input[type='text']::placeholder {
		color: var(--muted);
		font-weight: 500;
	}
	input[type='text']:focus {
		box-shadow: var(--off-sm) var(--blue);
	}

	/* ── Buttons: solid ink-bordered keys with a hard offset ─────── */
	.btn {
		font-family: var(--font-display);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		font-size: 1.15rem;
		font-weight: 800;
		padding: 0.7rem 1.5rem;
		border-radius: var(--radius);
		border: var(--border) solid var(--ink);
		color: var(--on-fill);
		box-shadow: var(--off) var(--ink);
		transition:
			transform 0.1s var(--ease),
			box-shadow 0.1s var(--ease);
	}
	.btn.wide {
		width: 100%;
	}
	.btn-blue {
		background: var(--blue);
	}
	.btn-coral {
		background: var(--coral);
	}
	.btn-ghost {
		background: var(--paper-2);
		color: var(--ink);
	}
	.btn:hover:not(:disabled) {
		transform: translate(2px, 2px);
		box-shadow: var(--off-sm) var(--ink);
	}
	.btn:active:not(:disabled) {
		transform: translate(6px, 6px);
		box-shadow: 0 0 0 var(--ink);
	}
	.btn:disabled {
		background: var(--surface);
		color: var(--muted);
		box-shadow: var(--off) var(--surface);
		border-color: var(--muted);
	}

	/* ── PLAYING ────────────────────────────────────────────────── */
	.play {
		width: min(360px, 100%);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.9rem, 3vw, 1.35rem);
	}
	.hud {
		width: 100%;
		display: flex;
		justify-content: space-between;
		gap: 0.6rem;
		z-index: var(--z-hud);
	}
	.hud-chip {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.4rem 0.8rem;
		border: var(--border) solid var(--ink);
		border-radius: var(--radius);
		background: var(--paper-2);
		font-weight: 700;
		box-shadow: var(--off-sm) var(--ink);
	}
	.hud-chip.player {
		max-width: 55%;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		color: var(--ink);
	}
	.hud-chip.streak {
		background: var(--ink);
		color: var(--paper-2);
	}
	.streak-label {
		font-size: 0.7rem;
		color: var(--gold);
	}
	.streak-num {
		font-family: var(--font-display);
		font-weight: 900;
		font-size: 1.5rem;
		line-height: 1;
		color: var(--gold);
		font-variant-numeric: tabular-nums;
		min-width: 1ch;
		text-align: center;
	}
	.streak-num.pop {
		animation: pop 0.4s var(--ease);
	}
	@keyframes pop {
		0% {
			transform: scale(1.8);
			color: var(--good);
		}
		100% {
			transform: scale(1);
			color: var(--gold);
		}
	}

	.stage {
		position: relative;
	}
	.stage-tag {
		position: absolute;
		top: -16px;
		right: -16px;
		z-index: var(--z-hud);
		width: 44px;
		height: 44px;
		display: grid;
		place-items: center;
		background: var(--coral);
		color: var(--on-fill);
		border: var(--border) solid var(--ink);
		border-radius: 50%;
		font-family: var(--font-display);
		font-weight: 900;
		font-size: 1.6rem;
		box-shadow: var(--off-sm) var(--ink);
		transform: rotate(8deg);
	}
	.cover-frame {
		width: clamp(220px, 72vw, 300px);
		aspect-ratio: 600 / 900;
		border: var(--border-heavy) solid var(--ink);
		border-radius: var(--radius);
		overflow: hidden;
		background: var(--surface);
		box-shadow: var(--off-lg) var(--coral);
	}
	.cover-slot {
		width: 100%;
		height: 100%;
	}
	.cover {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	img.cover {
		opacity: 0;
		transition: opacity 0.35s var(--ease);
	}
	img.cover.loaded {
		opacity: 1;
	}
	.cover.skeleton {
		background-image: repeating-linear-gradient(
			-45deg,
			var(--surface),
			var(--surface) 12px,
			oklch(0.9 0.02 250) 12px,
			oklch(0.9 0.02 250) 24px
		);
		background-size: 200% 100%;
		animation: shimmer 1.1s linear infinite;
	}
	@keyframes shimmer {
		from {
			background-position: 0 0;
		}
		to {
			background-position: 48px 0;
		}
	}
	.cover.fallback {
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.6rem;
		padding: 1.25rem;
		text-align: center;
		background: var(--blue);
		color: var(--on-fill);
	}
	.fallback-title {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 1.4rem;
		line-height: 1.05;
		text-wrap: balance;
	}
	.cover.fallback small {
		opacity: 0.85;
		font-size: 0.8rem;
	}

	/* Year scoreboard */
	.readout {
		text-align: center;
	}
	.readout-label {
		display: block;
		font-size: 0.72rem;
		color: var(--muted);
		margin-bottom: -0.15rem;
	}
	.year {
		font-family: var(--font-display);
		font-weight: 900;
		font-size: clamp(3.5rem, 18vw, 4.75rem);
		line-height: 1;
		color: var(--blue-deep);
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.01em;
	}

	/* Slider as a chunky fader */
	.slider-wrap {
		width: 100%;
		padding-bottom: 1.6rem;
	}
	.slider {
		width: 100%;
		-webkit-appearance: none;
		appearance: none;
		height: 14px;
		border-radius: var(--radius);
		border: var(--border) solid var(--ink);
		/* filled portion = blue up to the thumb */
		background: linear-gradient(
			to right,
			var(--blue) 0 var(--pct),
			var(--paper-2) var(--pct) 100%
		);
		outline-offset: 5px;
	}
	.slider::-webkit-slider-thumb {
		-webkit-appearance: none;
		appearance: none;
		width: 26px;
		height: 30px;
		border-radius: 4px;
		background: var(--coral);
		border: var(--border) solid var(--ink);
		box-shadow: var(--off-sm) var(--ink);
		cursor: grab;
		margin-top: -1px;
	}
	.slider::-webkit-slider-thumb:active {
		cursor: grabbing;
	}
	.slider::-moz-range-thumb {
		width: 26px;
		height: 30px;
		border-radius: 4px;
		background: var(--coral);
		border: var(--border) solid var(--ink);
		cursor: grab;
	}
	.ticks {
		position: relative;
		height: 9px;
		margin-top: 5px;
	}
	.tick {
		position: absolute;
		top: 0;
		width: 2px;
		height: 9px;
		background: var(--muted);
		transform: translateX(-50%);
	}
	.range-ends {
		display: flex;
		justify-content: space-between;
		margin-top: 0.45rem;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 0.85rem;
		color: var(--ink-soft);
		font-variant-numeric: tabular-nums;
	}

	/* Correct result = a stamped slip */
	.result {
		width: 100%;
		display: flex;
		align-items: center;
		gap: 0.7rem;
		padding: 0.85rem 1rem;
		border: var(--border) solid var(--ink);
		border-radius: var(--radius);
		background: var(--good);
		color: var(--on-fill);
		box-shadow: var(--off-sm) var(--ink);
		z-index: var(--z-banner);
	}
	.result-mark {
		font-size: 1.5rem;
		font-weight: 900;
		line-height: 1;
	}
	.result-text {
		font-weight: 600;
		font-size: 1rem;
	}
	.result-text b {
		font-family: var(--font-display);
		font-weight: 900;
		font-size: 1.15rem;
	}

	/* ── LOST ───────────────────────────────────────────────────── */
	.lost {
		width: min(460px, 100%);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.5rem;
	}
	.lost-card {
		width: 100%;
		padding: clamp(1.75rem, 5vw, 2.5rem);
		text-align: center;
		box-shadow: var(--off-lg) var(--coral);
	}
	.game-over {
		margin: 0 0 1rem;
		font-family: var(--font-display);
		font-weight: 900;
		font-size: clamp(2.75rem, 13vw, 4rem);
		line-height: 0.9;
		text-transform: uppercase;
		letter-spacing: -0.01em;
		color: var(--coral);
	}
	.game-over.shake {
		animation: shake 0.5s var(--ease) both;
	}
	@keyframes shake {
		0% {
			transform: translateY(-12px) rotate(-2deg);
			opacity: 0;
		}
		35% {
			transform: translateX(6px) rotate(1deg);
			opacity: 1;
		}
		55% {
			transform: translateX(-5px) rotate(-1deg);
		}
		75% {
			transform: translateX(3px);
		}
		100% {
			transform: translateX(0);
		}
	}
	.lost-msg {
		line-height: 1.65;
		color: var(--ink-soft);
		margin: 0 0 1.75rem;
		font-size: 1.05rem;
	}
	.lost-msg .hl {
		font-family: var(--font-display);
		font-weight: 900;
		font-size: 1.3rem;
		color: var(--ink);
	}
	.lost-actions {
		display: flex;
		gap: 0.75rem;
		justify-content: center;
		flex-wrap: wrap;
	}
	.lost-actions .btn {
		flex: 1 1 auto;
	}
	.saving {
		font-family: var(--font-display);
		text-transform: uppercase;
		letter-spacing: 0.1em;
		font-size: 0.8rem;
		color: var(--muted);
		margin: 0;
	}
</style>
