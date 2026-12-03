import { useEffect, useRef, useState } from 'react';
import { DOJO_DRILLS, type ArmoryItem } from '../data/armoryData';

interface DojoViewProps {
  items: ArmoryItem[];
}

export function DojoView({ items }: DojoViewProps) {
  const [selectedDrillId, setSelectedDrillId] = useState(DOJO_DRILLS[0].id);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 100
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(DOJO_DRILLS[0].bestStreak);
  const [lastResult, setLastResult] = useState<string>('Press Strike / Parry during the highlighted window.');

  const rafRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  const equippedWeapon = items.find((i) => i.category === 'weapons' && i.equipped) ?? items[0];
  const windupMs = parseInt(equippedWeapon.stats.windup, 10) || 380;
  const parryMs = parseInt(equippedWeapon.stats.parry, 10) || 220;
  const cycleMs = windupMs + parryMs + 350;

  useEffect(() => {
    if (!running) {
      cancelAnimationFrame(rafRef.current);
      setProgress(0);
      return;
    }

    startTimeRef.current = performance.now();
    const loop = (now: number) => {
      const elapsed = (now - startTimeRef.current) % cycleMs;
      const pct = (elapsed / cycleMs) * 100;
      setProgress(pct);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [running, cycleMs]);

  const winStartPct = (windupMs / cycleMs) * 100;
  const winEndPct = ((windupMs + parryMs) / cycleMs) * 100;

  const handleParryAttempt = () => {
    if (!running) {
      setRunning(true);
      setLastResult('Drill active — time your deflection inside the highlighted steel zone.');
      return;
    }

    const inWindow = progress >= winStartPct && progress <= winEndPct;
    const centerPct = (winStartPct + winEndPct) / 2;
    const offsetMs = Math.round(((progress - centerPct) / 100) * cycleMs);

    if (inWindow) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((prev) => Math.max(prev, nextStreak));
      setLastResult(`Clean Deflection (${offsetMs >= 0 ? `+${offsetMs}` : offsetMs} ms)`);
    } else {
      setStreak(0);
      setLastResult(
        progress < winStartPct
          ? `Early Input (${offsetMs} ms) — wait for shoulder drop`
          : `Late Input (+${offsetMs} ms) — recovery punished`,
      );
    }
    startTimeRef.current = performance.now();
  };

  const selectedDrill = DOJO_DRILLS.find((d) => d.id === selectedDrillId) ?? DOJO_DRILLS[0];

  return (
    <main className="p-gutter-xl grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start flex-1">
      {/* Left Column: Training Drills */}
      <section className="xl:col-span-7 flex flex-col gap-gutter-lg" aria-label="Dojo drills">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-dark-outline-variant pb-gutter-sm">
          <h2 className="font-headline text-headline-md text-dark-on-surface">Combat Drills</h2>
          <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
            Calibrated to {equippedWeapon.name}
          </span>
        </div>

        <div className="flex flex-col gap-gutter-md">
          {DOJO_DRILLS.map((drill) => {
            const active = drill.id === selectedDrill.id;
            return (
              <button
                key={drill.id}
                type="button"
                onClick={() => {
                  setSelectedDrillId(drill.id);
                  setBestStreak(drill.bestStreak);
                  setStreak(0);
                }}
                className={[
                  'text-left p-gutter-lg rounded border-2 transition-colors duration-state-change ease-state-change cursor-pointer flex flex-col gap-gutter-sm',
                  active
                    ? 'bg-dark-surface-container border-dark-primary'
                    : 'bg-dark-surface-container-low border-dark-outline-variant hover:bg-dark-surface-container',
                ].join(' ')}
              >
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span className="font-display text-title-lg text-dark-on-surface">
                    {drill.name}
                  </span>
                  <span className="font-mono text-mono-sm text-accent-brass tabular-nums">
                    Best Streak · {drill.bestStreak}
                  </span>
                </div>
                <div className="flex items-center gap-gutter-md text-label-md font-label uppercase text-dark-primary">
                  <span>{drill.focus}</span>
                  <span className="text-dark-outline" aria-hidden="true">·</span>
                  <span className="font-mono">{drill.windowTarget}</span>
                </div>
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  {drill.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Right Column: Interactive Timing Trainer */}
      <aside
        className="xl:col-span-5 flex flex-col gap-gutter-md p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant"
        aria-label="Frame timing trainer"
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-dark-on-surface">
            {selectedDrill.name}
          </h2>
          <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
            {parryMs} ms Window
          </span>
        </div>

        {/* Timing Bar */}
        <div className="p-gutter-md rounded bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
            <span>Wind-up ({windupMs} ms)</span>
            <span className="text-dark-primary">Parry ({parryMs} ms)</span>
            <span>Recovery</span>
          </div>

          <div className="relative h-8 rounded bg-dark-surface-container border border-dark-outline-variant overflow-hidden">
            {/* Active Parry Zone */}
            <div
              className="absolute top-0 bottom-0 bg-dark-primary-container/45 border-x border-dark-primary"
              style={{
                left: `${winStartPct}%`,
                width: `${winEndPct - winStartPct}%`,
              }}
            />
            {/* Cursor */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-accent-brass"
              style={{ left: `${progress}%` }}
            />
          </div>

          <p className="font-mono text-mono-sm text-dark-on-surface">{lastResult}</p>
        </div>

        <div className="grid grid-cols-2 gap-gutter-sm p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm uppercase text-dark-on-surface-variant">
              Current Streak
            </span>
            <span className="font-mono text-mono-md tabular-nums text-dark-on-surface">
              {streak}
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm uppercase text-dark-on-surface-variant">
              Best Streak
            </span>
            <span className="font-mono text-mono-md tabular-nums text-accent-brass">
              {bestStreak}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handleParryAttempt}
            className="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-dark-primary-container text-dark-on-primary-container border border-dark-primary hover:bg-dark-primary hover:text-dark-on-primary transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span className="font-label text-label-lg uppercase">
              {running ? 'Deflect Now' : 'Start Cadence Drill'}
            </span>
          </button>
          {running && (
            <button
              type="button"
              onClick={() => setRunning(false)}
              className="px-gutter-md py-gutter-sm rounded bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant hover:border-dark-primary font-label text-label-lg uppercase cursor-pointer transition-colors duration-state-change ease-state-change"
            >
              Stop
            </button>
          )}
        </div>
      </aside>
    </main>
  );
}
