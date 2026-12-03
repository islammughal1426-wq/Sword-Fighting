import { useEffect, useState } from 'react';
import { ARENA_MODES, RARITY_META, type ArmoryItem, type NavSection } from '../data/armoryData';

interface PlayViewProps {
  items: ArmoryItem[];
  onNavigate: (section: NavSection) => void;
}

const REGIONS = [
  { id: 'na-east', label: 'NA-East · Virginia', ping: '18 ms' },
  { id: 'eu-central', label: 'EU-Central · Frankfurt', ping: '34 ms' },
  { id: 'asia-east', label: 'Asia-East · Tokyo', ping: '29 ms' },
];

export function PlayView({ items, onNavigate }: PlayViewProps) {
  const [selectedModeId, setSelectedModeId] = useState(ARENA_MODES[0].id);
  const [regionId, setRegionId] = useState(REGIONS[0].id);
  const [inQueue, setInQueue] = useState(false);
  const [queueSeconds, setQueueSeconds] = useState(0);

  useEffect(() => {
    if (!inQueue) {
      setQueueSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setQueueSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [inQueue]);

  const selectedMode = ARENA_MODES.find((m) => m.id === selectedModeId) ?? ARENA_MODES[0];
  const equippedWeapon = items.find((i) => i.category === 'weapons' && i.equipped);
  const equippedShield = items.find((i) => i.category === 'shields' && i.equipped);
  const equippedArmor = items.find((i) => i.category === 'armor' && i.equipped);
  const equippedFinish = items.find((i) => i.category === 'finishes' && i.equipped);

  const formattedTime = `${String(Math.floor(queueSeconds / 60)).padStart(2, '0')}:${String(
    queueSeconds % 60,
  ).padStart(2, '0')}`;

  return (
    <main className="p-gutter-xl grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start flex-1">
      {/* Left Column: Arena Modes & Region */}
      <section className="xl:col-span-7 flex flex-col gap-gutter-lg" aria-label="Arena modes">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-dark-outline-variant pb-gutter-sm">
          <h2 className="font-headline text-headline-md text-dark-on-surface">Select Crucible</h2>
          <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
            Season IV · Active Ladder
          </span>
        </div>

        <div className="flex flex-col gap-gutter-md">
          {ARENA_MODES.map((mode) => {
            const active = mode.id === selectedMode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  if (!inQueue) setSelectedModeId(mode.id);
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
                    {mode.name}
                  </span>
                  <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                    Est. {mode.queueEstimate} · {mode.activePlayers} in queue
                  </span>
                </div>
                <span className="font-label text-label-md uppercase text-accent-brass">
                  {mode.format}
                </span>
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  {mode.ruleset}
                </p>
              </button>
            );
          })}
        </div>

        {/* Server Region */}
        <div className="p-gutter-md rounded bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md uppercase text-dark-on-surface-variant">
            Matchmaking Region
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            {REGIONS.map((reg) => {
              const selected = reg.id === regionId;
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setRegionId(reg.id)}
                  className={[
                    'p-gutter-sm rounded border text-left transition-colors duration-state-change ease-state-change cursor-pointer flex flex-col gap-gutter-xs',
                    selected
                      ? 'bg-dark-surface-container-high border-dark-primary text-dark-on-surface'
                      : 'bg-dark-surface-container border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface',
                  ].join(' ')}
                >
                  <span className="font-label text-label-md truncate">{reg.label}</span>
                  <span className="font-mono text-mono-sm text-success tabular-nums">
                    {reg.ping}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Right Column: Active Loadout & Queue Control */}
      <aside
        className="xl:col-span-5 flex flex-col gap-gutter-md p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant"
        aria-label="Active loadout and queue"
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-dark-on-surface">Active Loadout</h2>
          <button
            type="button"
            onClick={() => onNavigate('armory')}
            className="font-label text-label-md uppercase text-dark-primary hover:underline cursor-pointer"
          >
            Edit in Armory
          </button>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {[
            { slot: 'Primary Weapon', item: equippedWeapon },
            { slot: 'Off-Hand Shield', item: equippedShield },
            { slot: 'Armor Set', item: equippedArmor },
            { slot: 'Blade Finish', item: equippedFinish },
          ].map(({ slot, item }) => {
            const rarity = item ? RARITY_META[item.rarity] : null;
            return (
              <div
                key={slot}
                className="p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant flex items-center justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-label text-label-sm uppercase text-dark-on-surface-variant">
                    {slot}
                  </span>
                  <span className="font-title text-title-md text-dark-on-surface truncate">
                    {item ? item.name : 'Standard Crucible Steel'}
                  </span>
                </div>
                {rarity ? (
                  <span
                    className={`font-label text-label-sm uppercase whitespace-nowrap shrink-0 ${rarity.colorClass}`}
                  >
                    {rarity.label}
                  </span>
                ) : (
                  <span className="font-label text-label-sm uppercase text-dark-outline whitespace-nowrap shrink-0">
                    Default
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Queue Status Box */}
        <div className="p-gutter-md rounded bg-dark-surface-container-lowest border border-dark-outline-variant flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm uppercase text-dark-on-surface-variant">
              {inQueue ? `Searching · ${selectedMode.name}` : 'Ready for Match'}
            </span>
            <span className="font-mono text-mono-md tabular-nums text-dark-on-surface">
              {inQueue ? `Elapsed ${formattedTime}` : `Est. Wait ${selectedMode.queueEstimate}`}
            </span>
          </div>
          <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
            {inQueue ? 'MMR 1,640' : 'Solo Queue'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setInQueue((prev) => !prev)}
          className={
            inQueue
              ? 'w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-dark-secondary-container text-dark-on-secondary-container border border-accent-ember hover:bg-accent-ember hover:text-white transition-colors duration-state-change ease-state-change cursor-pointer'
              : 'w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-dark-primary-container text-dark-on-primary-container border border-dark-primary hover:bg-dark-primary hover:text-dark-on-primary transition-colors duration-state-change ease-state-change cursor-pointer'
          }
        >
          <span className="font-label text-label-lg uppercase">
            {inQueue ? 'Leave Queue' : 'Find Match'}
          </span>
        </button>
      </aside>
    </main>
  );
}
