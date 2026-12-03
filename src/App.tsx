import { useState } from 'react';
import { ArmoryView } from './components/ArmoryView';
import { DojoView } from './components/DojoView';
import { PlayView } from './components/PlayView';
import { ReplaysView } from './components/ReplaysView';
import { SettingsView } from './components/SettingsView';
import { SocialView } from './components/SocialView';
import {
  INITIAL_ARMORY_ITEMS,
  INITIAL_FRIENDS,
  type ArmoryItem,
  type NavSection,
} from './data/armoryData';

const NAV_ITEMS: { id: NavSection; label: string; icon: string }[] = [
  { id: 'play', label: 'Play', icon: 'sports_martial_arts' },
  { id: 'armory', label: 'Armory', icon: 'shield' },
  { id: 'dojo', label: 'Dojo', icon: 'fitness_center' },
  { id: 'replays', label: 'Replays', icon: 'movie' },
  { id: 'social', label: 'Social', icon: 'group' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

const HEADER_META: Record<NavSection, { title: string; subtitle: string }> = {
  play: { title: 'Play', subtitle: 'Crucible Matchmaking & Loadout' },
  armory: { title: 'Armory', subtitle: 'Loadout & 3D Inspection' },
  dojo: { title: 'Dojo', subtitle: 'Frame Timing & Riposte Drills' },
  replays: { title: 'Replays', subtitle: 'Match Telemetry & Round Review' },
  social: { title: 'Social', subtitle: 'Friends, Rivals & Party Squad' },
  settings: { title: 'Settings', subtitle: 'Viewport, Combat & Audio Mix' },
};

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('armory');
  const [items, setItems] = useState<ArmoryItem[]>(INITIAL_ARMORY_ITEMS);
  const [crowns, setCrowns] = useState<number>(3450);
  const [partyOpen, setPartyOpen] = useState<boolean>(false);
  const [partyMembers, setPartyMembers] = useState<string[]>([]);

  const onlineFriends = INITIAL_FRIENDS.filter((f) => f.status !== 'Offline');

  const handleEquipItem = (target: ArmoryItem) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.category !== target.category) return item;
        return { ...item, equipped: item.id === target.id };
      }),
    );
  };

  const handleUnlockAndEquipItem = (target: ArmoryItem) => {
    if (target.owned || crowns < target.price) return;
    setCrowns((prev) => prev - target.price);
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === target.id) {
          return { ...item, owned: true, equipped: true };
        }
        if (item.category === target.category) {
          return { ...item, equipped: false };
        }
        return item;
      }),
    );
  };

  const handleTogglePartyMember = (handle: string) => {
    setPartyMembers((prev) =>
      prev.includes(handle) ? prev.filter((m) => m !== handle) : [...prev, handle],
    );
  };

  const meta = HEADER_META[activeNav];
  const queueLabel = partyMembers.length > 0 ? `Duo (${1 + partyMembers.length}/2)` : 'Solo Queue';

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[240px_1fr]">
      {/* Shared Left Navigation Shell */}
      <aside className="lg:min-h-screen bg-dark-surface-container-low border-b lg:border-b-0 lg:border-r border-dark-outline-variant flex flex-col justify-between p-gutter-lg gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xl">
          {/* Brand Mark */}
          <div className="flex items-center gap-gutter-sm px-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-lg text-dark-primary"
              aria-hidden="true"
            >
              swords
            </span>
            <span className="font-display text-headline-md text-dark-on-surface tracking-wider">
              IRONBOUND
            </span>
          </div>

          {/* Primary Navigation */}
          <nav aria-label="Main navigation" className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-col gap-gutter-xs">
            {NAV_ITEMS.map((nav) => {
              const isActive = activeNav === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setActiveNav(nav.id)}
                  className={
                    isActive
                      ? 'flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded bg-dark-surface-container-high text-dark-primary border border-dark-primary transition-colors duration-state-change ease-state-change cursor-pointer text-left'
                      : 'flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded border border-transparent text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change cursor-pointer text-left'
                  }
                >
                  <span
                    className={`material-symbols-outlined text-title-lg ${
                      isActive ? 'material-symbols-filled' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {nav.icon}
                  </span>
                  <span className="font-label text-label-lg uppercase whitespace-nowrap shrink-0">
                    {nav.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Party / Friends Drawer Trigger */}
        <div className="relative flex flex-col gap-gutter-sm">
          {partyOpen && (
            <div className="p-gutter-md rounded bg-dark-surface-container-high border border-dark-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm uppercase text-dark-on-surface-variant">
                  Online Friends
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPartyOpen(false);
                    setActiveNav('social');
                  }}
                  className="font-label text-label-sm uppercase text-dark-primary hover:underline cursor-pointer"
                >
                  Roster
                </button>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                {onlineFriends.map((friend) => {
                  const invited = partyMembers.includes(friend.handle);
                  return (
                    <div
                      key={friend.id}
                      className="flex items-center justify-between gap-gutter-sm py-gutter-xs border-t border-dark-outline-variant first:border-t-0"
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="font-title text-body-md text-dark-on-surface truncate">
                          {friend.handle}
                        </span>
                        <span className="font-mono text-mono-sm text-dark-on-surface-variant truncate">
                          {friend.status}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTogglePartyMember(friend.handle)}
                        className="px-gutter-sm py-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant hover:border-dark-primary font-label text-label-sm uppercase text-dark-primary cursor-pointer shrink-0"
                      >
                        {invited ? 'Leave' : 'Invite'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            aria-expanded={partyOpen}
            onClick={() => setPartyOpen((prev) => !prev)}
            className="w-full p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant hover:border-dark-primary flex items-center justify-between gap-gutter-sm transition-colors duration-state-change ease-state-change cursor-pointer text-left"
          >
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined material-symbols-filled text-title-md text-success"
                aria-hidden="true"
              >
                circle
              </span>
              <div className="flex flex-col">
                <span className="font-label text-label-md text-dark-on-surface">
                  {queueLabel}
                </span>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                  {onlineFriends.length} Online
                </span>
              </div>
            </div>
            <span
              className="material-symbols-outlined text-title-md text-dark-on-surface-variant"
              aria-hidden="true"
            >
              {partyOpen ? 'expand_more' : 'expand_less'}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex flex-col min-w-0">
        {/* Top Bar: Title + Currency & Profile */}
        <header className="px-gutter-xl py-gutter-md border-b border-dark-outline-variant bg-dark-surface-container-low flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-baseline gap-gutter-md">
            <h1 className="font-display text-headline-lg text-dark-on-surface">{meta.title}</h1>
            <span className="font-body text-body-md text-dark-on-surface-variant">
              {meta.subtitle}
            </span>
          </div>

          <div className="flex items-center gap-gutter-lg">
            {/* Currency Balance */}
            <div
              className="flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant"
              aria-label="Iron Crowns balance"
            >
              <span
                className="material-symbols-outlined text-title-md text-accent-brass"
                aria-hidden="true"
              >
                toll
              </span>
              <span className="font-mono text-mono-md tabular-nums text-dark-on-surface">
                {crowns.toLocaleString('en-US')}
              </span>
              <span className="font-label text-label-sm uppercase text-dark-on-surface-variant">
                Crowns
              </span>
            </div>

            {/* Player Profile */}
            <div className="flex items-center gap-gutter-sm pl-gutter-md border-l border-dark-outline-variant">
              <div className="w-9 h-9 rounded bg-dark-primary-container text-dark-on-primary-container flex items-center justify-center border border-dark-primary">
                <span className="font-display text-title-md">KV</span>
              </div>
              <div className="flex flex-col">
                <span className="font-label text-label-md text-dark-on-surface">Kaelen_V</span>
                <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                  Gold II · 1,640 MMR
                </span>
              </div>
            </div>
          </div>
        </header>

        {activeNav === 'armory' && (
          <ArmoryView
            items={items}
            crowns={crowns}
            onEquipItem={handleEquipItem}
            onUnlockAndEquipItem={handleUnlockAndEquipItem}
          />
        )}
        {activeNav === 'play' && <PlayView items={items} onNavigate={setActiveNav} />}
        {activeNav === 'dojo' && <DojoView items={items} />}
        {activeNav === 'replays' && <ReplaysView />}
        {activeNav === 'social' && (
          <SocialView
            friends={INITIAL_FRIENDS}
            partyMembers={partyMembers}
            onTogglePartyMember={handleTogglePartyMember}
          />
        )}
        {activeNav === 'settings' && <SettingsView />}
      </div>
    </div>
  );
}
