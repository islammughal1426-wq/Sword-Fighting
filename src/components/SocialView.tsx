import { useState } from 'react';
import type { FriendEntry } from '../data/armoryData';

interface SocialViewProps {
  friends: FriendEntry[];
  partyMembers: string[];
  onTogglePartyMember: (handle: string) => void;
}

export function SocialView({
  friends,
  partyMembers,
  onTogglePartyMember,
}: SocialViewProps) {
  const [query, setQuery] = useState('');
  const [challengedHandle, setChallengedHandle] = useState<string | null>(null);

  const visibleFriends = friends.filter((f) =>
    f.handle.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <main className="p-gutter-xl grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start flex-1">
      {/* Left Column: Roster */}
      <section className="xl:col-span-7 flex flex-col gap-gutter-lg" aria-label="Friends roster">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-dark-outline-variant pb-gutter-sm">
          <h2 className="font-headline text-headline-md text-dark-on-surface">
            Friends &amp; Rivals
          </h2>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter handle..."
            aria-label="Filter friends by handle"
            className="px-gutter-md py-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant text-body-md text-dark-on-surface placeholder:text-dark-outline focus:outline-none focus:border-dark-primary"
          />
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {visibleFriends.map((friend) => {
            const inParty = partyMembers.includes(friend.handle);
            const isOnline = friend.status !== 'Offline';
            return (
              <div
                key={friend.id}
                className="p-gutter-md rounded bg-dark-surface-container-low border border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md">
                  <div className="w-10 h-10 rounded bg-dark-surface-container-high border border-dark-outline-variant flex items-center justify-center font-display text-title-md text-dark-on-surface">
                    {friend.initials}
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-title text-title-md text-dark-on-surface">
                        {friend.handle}
                      </span>
                      <span
                        className={`font-label text-label-sm uppercase ${
                          isOnline ? 'text-success' : 'text-dark-outline'
                        }`}
                      >
                        {friend.status}
                      </span>
                    </div>
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                      {friend.rank} · {friend.activity}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-gutter-sm">
                  <button
                    type="button"
                    disabled={!isOnline}
                    onClick={() => onTogglePartyMember(friend.handle)}
                    className={
                      inParty
                        ? 'px-gutter-md py-gutter-xs rounded bg-dark-surface-container text-dark-on-surface border border-dark-primary font-label text-label-md uppercase cursor-pointer'
                        : 'px-gutter-md py-gutter-xs rounded bg-dark-primary-container text-dark-on-primary-container border border-dark-primary hover:bg-dark-primary hover:text-dark-on-primary disabled:opacity-40 disabled:cursor-not-allowed font-label text-label-md uppercase cursor-pointer'
                    }
                  >
                    {inParty ? 'Remove' : 'Invite'}
                  </button>
                  <button
                    type="button"
                    disabled={!isOnline}
                    onClick={() => setChallengedHandle(friend.handle)}
                    className="px-gutter-md py-gutter-xs rounded bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant hover:border-accent-brass disabled:opacity-40 disabled:cursor-not-allowed font-label text-label-md uppercase cursor-pointer"
                  >
                    {challengedHandle === friend.handle ? 'Duel Sent' : 'Challenge'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Right Column: Party Inspector */}
      <aside
        className="xl:col-span-5 flex flex-col gap-gutter-md p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant"
        aria-label="Party formation"
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-dark-on-surface">
            Active Party
          </h2>
          <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
            {1 + partyMembers.length} / 2 Duelists
          </span>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <div className="p-gutter-md rounded bg-dark-surface-container border border-dark-primary flex items-center justify-between">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-title text-title-md text-dark-on-surface">Kaelen_V</span>
              <span className="font-mono text-mono-sm text-dark-primary">
                Party Leader · Gold II
              </span>
            </div>
            <span className="font-label text-label-sm uppercase text-success">Ready</span>
          </div>

          {partyMembers.length === 0 ? (
            <div className="p-gutter-md rounded bg-dark-surface-container-lowest border border-dashed border-dark-outline-variant text-center">
              <span className="font-body text-body-md text-dark-on-surface-variant">
                Solo Queue active. Invite an online friend for 2v2 Crucible.
              </span>
            </div>
          ) : (
            partyMembers.map((handle) => (
              <div
                key={handle}
                className="p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant flex items-center justify-between"
              >
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-title text-title-md text-dark-on-surface">{handle}</span>
                  <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                    Squad Member
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onTogglePartyMember(handle)}
                  className="font-label text-label-sm uppercase text-accent-ember hover:underline cursor-pointer"
                >
                  Kick
                </button>
              </div>
            ))
          )}
        </div>
      </aside>
    </main>
  );
}
