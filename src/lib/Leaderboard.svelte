<script>
	export let entries = [];
	export let highlightName = '';

	const place = ['gold', 'silver', 'bronze'];

	function fmtDate(ts) {
		try {
			return new Date(ts).toLocaleDateString('en-US', {
				day: '2-digit',
				month: 'short',
				year: 'numeric'
			});
		} catch {
			return '';
		}
	}
</script>

<div class="board">
	<h2>High Scores</h2>
	{#if entries.length === 0}
		<p class="empty">No runs yet. Be the first on the board.</p>
	{:else}
		<ol>
			{#each entries.slice(0, 10) as e, i}
				<li class:me={highlightName && e.name === highlightName} class:podium={i < 3}>
					<span class="rank {place[i] ?? 'plain'}">{i + 1}</span>
					<span class="name">{e.name}</span>
					<span class="date">{fmtDate(e.date)}</span>
					<span class="score">{e.score}</span>
				</li>
			{/each}
		</ol>
	{/if}
</div>

<style>
	.board {
		width: 100%;
		background: var(--paper-2);
		border: var(--border-heavy) solid var(--ink);
		border-radius: var(--radius);
		box-shadow: var(--off-lg) var(--ink);
		padding: 1.25rem 1.4rem 1.5rem;
	}
	h2 {
		margin: 0 0 1rem;
		font-family: var(--font-display);
		font-weight: 900;
		font-size: 1.6rem;
		text-transform: uppercase;
		letter-spacing: 0.02em;
		color: var(--ink);
		text-align: center;
	}
	.empty {
		text-align: center;
		color: var(--muted);
		margin: 1.25rem 0 0.5rem;
		font-weight: 500;
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}
	li {
		display: grid;
		grid-template-columns: 2.1rem 1fr auto auto;
		align-items: center;
		gap: 0.75rem;
		padding: 0.5rem 0.7rem;
		background: var(--paper);
		border: var(--border) solid var(--ink);
		border-radius: var(--radius);
		font-variant-numeric: tabular-nums;
	}
	li.me {
		background: var(--blue);
		color: var(--on-fill);
		box-shadow: var(--off-sm) var(--ink);
	}
	li.me .date {
		color: oklch(0.92 0.03 250);
	}
	li.me .score {
		color: var(--on-fill);
	}
	.rank {
		display: grid;
		place-items: center;
		width: 1.9rem;
		height: 1.9rem;
		border: var(--border) solid var(--ink);
		border-radius: 5px;
		font-family: var(--font-display);
		font-weight: 900;
		font-size: 1.05rem;
		color: var(--ink);
		background: var(--paper-2);
	}
	.rank.gold {
		background: var(--gold);
	}
	.rank.silver {
		background: oklch(0.82 0.01 250);
	}
	.rank.bronze {
		background: oklch(0.7 0.07 50);
		color: var(--on-fill);
	}
	.name {
		font-weight: 700;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.date {
		color: var(--muted);
		font-size: 0.78rem;
		font-weight: 500;
	}
	.score {
		font-family: var(--font-display);
		font-weight: 900;
		color: var(--gold-deep);
		font-size: 1.3rem;
		min-width: 1.5ch;
		text-align: right;
	}
</style>
