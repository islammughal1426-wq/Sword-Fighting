import { useEffect, useState } from 'react';
import { INITIAL_REPLAYS } from '../data/armoryData';

export function ReplaysView() {
  const [filter, setFilter] = useState<'all' | 'Victory' | 'Defeat'>('all');
  const [selectedId, setSelectedId] = useState(INITIAL_REPLAYS[0].id);
  const [playing, setPlaying] = useState(false);
  const [scrubber, setScrubber] = useState(32);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setScrubber((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 200);
    return () => window.clearInterval(timer);
  }, [playing]);

  const filtered = INITIAL_REPLAYS.filter((r) => filter === 'all' || r.result === filter);
  const selected = filtered.find((r) => r.id === selectedId) ?? filtered[0] ?? INITIAL_REPLAYS[0];

  return (
    <main className="p-gutter-xl grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start flex-1">
      {/* Left Column: Match History */}
      <section className="xl:col-span-7 flex flex-col gap-gutter-lg" aria-label="Match replays">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-dark-outline-variant">
          <div role="tablist" aria-label="Filter replays" className="flex items-center gap-gutter-xs">
            {(['all', 'Victory', 'Defeat'] as const).map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setFilter(tab)}
                  className={
                    active
                      ? 'px-gutter-md py-gutter-sm border-b-2 border-dark-primary text-dark-primary bg-dark-surface-container-low rounded-t transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0'
                      : 'px-gutter-md py-gutter-sm border-b-2 border-transparent text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0'
                  }
                >
                  <span className="font-label text-label-lg uppercase">
                    {tab === 'all' ? 'All Matches' : `${tab === 'Victory' ? 'Victories' : 'Defeats'}`}
                  </span>
                </button>
              );
            })}
          </div>
          <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums pb-gutter-sm">
            {filtered.length} Replays
          </span>
        </div>

        <div className="flex flex-col gap-gutter-md">
          {filtered.map((rep) => {
            const isSelected = rep.id === selected.id;
            const isWin = rep.result === 'Victory';
            return (
              <button
                key={rep.id}
                type="button"
                onClick={() => {
                  setSelectedId(rep.id);
                  setPlaying(false);
                  setScrubber(0);
                }}
                className={[
                  'text-left p-gutter-md rounded border-2 transition-colors duration-state-change ease-state-change cursor-pointer flex items-center justify-between gap-gutter-md',
                  isSelected
                    ? 'bg-dark-surface-container border-dark-primary'
                    : 'bg-dark-surface-container-low border-dark-outline-variant hover:bg-dark-surface-container',
                ].join(' ')}
              >
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center gap-gutter-sm">
                    <span
                      className={`font-label text-label-md uppercase ${
                        isWin ? 'text-success' : 'text-accent-ember'
                      }`}
                    >
                      {rep.result}
                    </span>
                    <span className="text-dark-outline" aria-hidden="true">·</span>
                    <span className="font-title text-title-md text-dark-on-surface">
                      vs {rep.opponent}
                    </span>
                  </div>
                  <span className="font-body text-body-md text-dark-on-surface-variant">
                    {rep.arena} · {rep.weaponUsed}
                  </span>
                </div>

                <div className="flex flex-col items-end gap-gutter-xs shrink-0">
                  <span className="font-mono text-mono-md tabular-nums text-dark-on-surface">
                    {rep.score}
                  </span>
                  <span className="font-mono text-mono-sm tabular-nums text-dark-on-surface-variant">
                    {rep.duration} · {rep.playedAt}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Right Column: Replay Timeline Inspector */}
      <aside
        className="xl:col-span-5 flex flex-col gap-gutter-md p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant"
        aria-label="Replay inspector"
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm uppercase text-dark-on-surface-variant">
              {selected.arena} · {selected.opponentRank}
            </span>
            <h2 className="font-display text-headline-md text-dark-on-surface">
              Kaelen_V vs {selected.opponent}
            </h2>
          </div>
          <span
            className={`font-mono text-mono-md tabular-nums ${
              selected.result === 'Victory' ? 'text-success' : 'text-accent-ember'
            }`}
          >
            {selected.score}
          </span>
        </div>

        {/* Scrubber Controls */}
        <div className="p-gutter-md rounded bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-dark-primary-container text-dark-on-primary-container border border-dark-primary font-label text-label-md uppercase cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {playing ? 'pause' : 'play_arrow'}
              </span>
              {playing ? 'Pause' : 'Play'}
            </button>
            <span className="font-mono text-mono-sm tabular-nums text-dark-on-surface-variant">
              Timeline {scrubber}% · {selected.duration}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={scrubber}
            aria-label="Replay timeline position"
            onChange={(e) => setScrubber(Number(e.target.value))}
            className="w-full accent-[#9BCDEF] cursor-pointer"
          />
        </div>

        {/* Round Breakdown */}
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase text-dark-on-surface-variant">
            Round Breakdown · Parry Rate {selected.parryRate}
          </span>
          <div className="flex flex-col gap-gutter-xs">
            {selected.rounds.map((rnd) => (
              <div
                key={rnd.round}
                className="p-gutter-sm rounded bg-dark-surface-container border border-dark-outline-variant flex items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span
                    className={`font-mono text-mono-sm font-bold w-6 ${
                      rnd.outcome === 'W' ? 'text-success' : 'text-accent-ember'
                    }`}
                  >
                    R{rnd.round}
                  </span>
                  <span className="font-body text-body-md text-dark-on-surface truncate">
                    {rnd.keyMoment}
                  </span>
                </div>
                <span className="font-mono text-mono-sm tabular-nums text-dark-on-surface-variant shrink-0">
                  {rnd.duration}
                </span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </main>
  );
}
