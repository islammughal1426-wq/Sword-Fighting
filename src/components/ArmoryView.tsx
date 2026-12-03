import { useState } from 'react';
import {
  RARITY_META,
  type ArmoryCategory,
  type ArmoryItem,
} from '../data/armoryData';
import { ArmoryViewport3D } from './ArmoryViewport3D';
import { ConfirmUnlockModal } from './ConfirmUnlockModal';
import { ItemThumbnail } from './ItemThumbnail';

interface ArmoryViewProps {
  items: ArmoryItem[];
  crowns: number;
  onEquipItem: (item: ArmoryItem) => void;
  onUnlockAndEquipItem: (item: ArmoryItem) => void;
}

const CATEGORIES: { id: ArmoryCategory; label: string }[] = [
  { id: 'weapons', label: 'Weapons' },
  { id: 'shields', label: 'Shields' },
  { id: 'armor', label: 'Armor' },
  { id: 'finishes', label: 'Finishes' },
];

export function ArmoryView({
  items,
  crowns,
  onEquipItem,
  onUnlockAndEquipItem,
}: ArmoryViewProps) {
  const [activeCategory, setActiveCategory] = useState<ArmoryCategory>('weapons');
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? 'valen-bastard');
  const [angle, setAngle] = useState<number>(0);
  const [zoomed, setZoomed] = useState<boolean>(false);
  const [modalItem, setModalItem] = useState<ArmoryItem | null>(null);

  const filteredItems = items.filter((item) => item.category === activeCategory);
  const selectedItem = items.find((item) => item.id === selectedId) ?? items[0];
  const equippedWeapon = items.find(
    (item) => item.category === 'weapons' && item.equipped,
  );
  const ashenEquipped = items.some(
    (item) => item.id === 'ashen-patina' && item.equipped,
  );

  const handleCategoryChange = (cat: ArmoryCategory) => {
    setActiveCategory(cat);
    const firstInCat = items.find((item) => item.category === cat);
    if (firstInCat) {
      setSelectedId(firstInCat.id);
    }
  };

  const handlePrimaryAction = () => {
    if (!selectedItem || selectedItem.equipped) return;
    if (selectedItem.owned) {
      onEquipItem(selectedItem);
    } else {
      setModalItem(selectedItem);
    }
  };

  const selectedRarity = RARITY_META[selectedItem.rarity];

  let actionLabel = 'Equipped';
  let actionClasses =
    'flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant cursor-not-allowed';
  let actionDisabled = true;

  if (!selectedItem.equipped) {
    if (selectedItem.owned) {
      actionLabel = selectedItem.category === 'weapons' ? 'Equip Blade' : 'Equip Item';
      actionClasses =
        'flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-dark-primary-container text-dark-on-primary-container border border-dark-primary hover:bg-dark-primary hover:text-dark-on-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary transition-colors duration-state-change ease-state-change cursor-pointer';
      actionDisabled = false;
    } else {
      actionLabel = `Unlock · ${selectedItem.price.toLocaleString('en-US')} Crowns`;
      actionDisabled = crowns < selectedItem.price;
      actionClasses =
        'flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-dark-tertiary-container text-dark-on-tertiary-container border border-accent-brass hover:bg-dark-tertiary hover:text-dark-on-tertiary disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-brass transition-colors duration-state-change ease-state-change cursor-pointer';
    }
  }

  return (
    <>
      <main className="p-gutter-xl grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start flex-1">
        {/* Left Column: Category Tabs & Item Grid (7 cols) */}
        <section className="xl:col-span-7 flex flex-col gap-gutter-lg" aria-label="Armory catalog">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-dark-outline-variant">
            <div role="tablist" aria-label="Armory categories" className="flex items-center gap-gutter-xs">
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    role="tab"
                    id={`tab-${cat.id}`}
                    type="button"
                    aria-selected={isActive}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => handleCategoryChange(cat.id)}
                    className={
                      isActive
                        ? 'px-gutter-md py-gutter-sm border-b-2 border-dark-primary text-dark-primary bg-dark-surface-container-low rounded-t transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0'
                        : 'px-gutter-md py-gutter-sm border-b-2 border-transparent text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0'
                    }
                  >
                    <span className="font-label text-label-lg uppercase">{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums pb-gutter-sm">
              {filteredItems.length} {filteredItems.length === 1 ? 'Item' : 'Items'}
            </span>
          </div>

          {/* Item Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-stretch">
            {filteredItems.map((item) => {
              const r = RARITY_META[item.rarity];
              const isSelected = item.id === selectedItem.id;

              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedId(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(item.id);
                    }
                  }}
                  className={[
                    'flex flex-col justify-between gap-gutter-sm p-gutter-md rounded border-2 bg-dark-surface-container-low hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change cursor-pointer h-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary',
                    isSelected ? 'border-dark-primary ring-1 ring-dark-primary' : r.borderClass,
                  ].join(' ')}
                >
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <span
                      className={`inline-flex items-center gap-gutter-xs font-label text-label-md uppercase ${r.colorClass}`}
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        {r.icon}
                      </span>
                      {r.label}
                    </span>

                    {item.equipped ? (
                      <span className="px-gutter-sm py-gutter-xs rounded-sm bg-dark-primary-container text-dark-on-primary-container font-label text-label-sm uppercase">
                        Equipped
                      </span>
                    ) : item.owned ? (
                      <span className="px-gutter-sm py-gutter-xs rounded-sm bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant font-label text-label-sm uppercase">
                        Owned
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-gutter-xs font-mono text-mono-sm tabular-nums text-accent-brass">
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          toll
                        </span>
                        {item.price.toLocaleString('en-US')}
                      </span>
                    )}
                  </header>

                  <ItemThumbnail
                    src={item.image}
                    alt={item.name}
                    category={item.category}
                    name={item.name}
                  />

                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-title text-title-md text-dark-on-surface">{item.name}</h3>
                    <p className="font-body text-body-md text-dark-on-surface-variant">
                      {item.classLabel}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: 3D Preview Pane & Inspector (5 cols) */}
        <aside
          className="xl:col-span-5 flex flex-col gap-gutter-md p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant"
          aria-label="3D Item Preview"
        >
          {/* 3D Viewport Stage */}
          <div className="relative rounded bg-dark-surface-container-lowest border border-dark-outline-variant overflow-hidden">
            {/* Top Viewport Overlay Controls */}
            <div className="absolute top-gutter-sm left-gutter-sm right-gutter-sm z-10 flex items-center justify-between gap-gutter-sm pointer-events-none">
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-dark-surface-container-high border border-dark-outline-variant font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                3D · {angle}°
              </span>

              <div className="flex items-center gap-gutter-xs pointer-events-auto">
                <button
                  type="button"
                  aria-label="Rotate item left"
                  onClick={() => setAngle((prev) => (prev - 45 + 360) % 360)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:border-dark-primary hover:text-dark-primary transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    rotate_left
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Rotate item right"
                  onClick={() => setAngle((prev) => (prev + 45) % 360)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:border-dark-primary hover:text-dark-primary transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    rotate_right
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Toggle close-up inspection"
                  aria-pressed={zoomed}
                  onClick={() => setZoomed((prev) => !prev)}
                  className={[
                    'inline-flex items-center justify-center w-9 h-9 rounded border transition-colors duration-state-change ease-state-change cursor-pointer',
                    zoomed
                      ? 'bg-dark-primary-container text-dark-on-primary-container border-dark-primary'
                      : 'bg-dark-surface-container-high text-dark-on-surface border-dark-outline-variant hover:border-dark-primary hover:text-dark-primary',
                  ].join(' ')}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {zoomed ? 'zoom_out' : 'zoom_in'}
                  </span>
                </button>
              </div>
            </div>

            {/* Real-time 3D WebGL Viewport */}
            <ArmoryViewport3D
              item={selectedItem}
              ashenFinishActive={ashenEquipped || selectedItem.id === 'ashen-patina'}
              equippedWeaponId={equippedWeapon?.id}
              angleDeg={angle}
              zoomed={zoomed}
              onAngleSync={setAngle}
            />

            {/* Bottom Turntable Hint */}
            <div className="px-gutter-md py-gutter-xs border-t border-dark-outline-variant bg-dark-surface-container flex items-center justify-between">
              <span className="font-label text-label-sm uppercase text-dark-on-surface-variant">
                Real-time 3D Viewport
              </span>
              <span className="font-mono text-mono-sm text-dark-outline tabular-nums">
                60 FPS · PBR
              </span>
            </div>
          </div>

          {/* Item Header & Rarity */}
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span
                className={`inline-flex items-center gap-gutter-xs font-label text-label-md uppercase ${selectedRarity.colorClass}`}
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  {selectedRarity.icon}
                </span>
                {selectedRarity.label}
              </span>
              <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                {selectedItem.classLabel}
              </span>
            </div>
            <h2 className="font-display text-headline-lg text-dark-on-surface text-balance">
              {selectedItem.name}
            </h2>
            <p className="font-body text-body-md text-dark-on-surface-variant text-pretty max-w-prose">
              {selectedItem.desc}
            </p>
          </div>

          {/* Combat & Frame Telemetry */}
          <div className="grid grid-cols-2 gap-gutter-sm p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm uppercase text-dark-on-surface-variant">
                Reach
              </span>
              <span className="font-mono text-mono-md tabular-nums text-dark-on-surface">
                {selectedItem.stats.reach}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm uppercase text-dark-on-surface-variant">
                Wind-up Tell
              </span>
              <span className="font-mono text-mono-md tabular-nums text-dark-on-surface">
                {selectedItem.stats.windup}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm uppercase text-dark-on-surface-variant">
                Parry Window
              </span>
              <span className="font-mono text-mono-md tabular-nums text-dark-primary">
                {selectedItem.stats.parry}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm uppercase text-dark-on-surface-variant">
                Recovery
              </span>
              <span className="font-mono text-mono-md tabular-nums text-dark-on-surface">
                {selectedItem.stats.recovery}
              </span>
            </div>
          </div>

          {/* Primary Action Row */}
          <div className="flex items-center gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              disabled={actionDisabled}
              onClick={handlePrimaryAction}
              className={actionClasses}
            >
              <span className="font-label text-label-lg uppercase">{actionLabel}</span>
            </button>
          </div>
        </aside>
      </main>

      <ConfirmUnlockModal
        item={modalItem}
        crowns={crowns}
        onClose={() => setModalItem(null)}
        onConfirm={(item) => {
          onUnlockAndEquipItem(item);
          setModalItem(null);
        }}
      />
    </>
  );
}
