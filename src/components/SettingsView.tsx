import { useState } from 'react';

export function SettingsView() {
  const [pbrQuality, setPbrQuality] = useState<'High' | 'Ultra'>('Ultra');
  const [masterVolume, setMasterVolume] = useState(78);
  const [sfxVolume, setSfxVolume] = useState(85);
  const [cameraSensitivity, setCameraSensitivity] = useState(60);
  const [autoEquipUnlock, setAutoEquipUnlock] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleReset = () => {
    setPbrQuality('Ultra');
    setMasterVolume(78);
    setSfxVolume(85);
    setCameraSensitivity(60);
    setAutoEquipUnlock(true);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <main className="p-gutter-xl grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start flex-1">
      <section className="xl:col-span-7 flex flex-col gap-gutter-lg" aria-label="System settings">
        <div className="flex items-center justify-between border-b border-dark-outline-variant pb-gutter-sm">
          <h2 className="font-headline text-headline-md text-dark-on-surface">
            Viewport &amp; Combat Preferences
          </h2>
          {savedNotice && (
            <span className="font-label text-label-md uppercase text-success">
              Preferences Saved
            </span>
          )}
        </div>

        <div className="p-gutter-lg rounded bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-title text-title-md text-dark-on-surface">
                3D Armory PBR Shading
              </span>
              <span className="font-body text-body-md text-dark-on-surface-variant">
                Anisotropic reflections and soft shadow filtering inside the Armory turntable.
              </span>
            </div>
            <div className="flex items-center gap-gutter-xs">
              {(['High', 'Ultra'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setPbrQuality(level)}
                  className={
                    pbrQuality === level
                      ? 'px-gutter-md py-gutter-xs rounded bg-dark-primary-container text-dark-on-primary-container border border-dark-primary font-label text-label-md uppercase cursor-pointer'
                      : 'px-gutter-md py-gutter-xs rounded bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant font-label text-label-md uppercase cursor-pointer'
                  }
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs border-t border-dark-outline-variant pt-gutter-md">
            <div className="flex items-center justify-between">
              <label htmlFor="orbit-sens" className="font-title text-title-md text-dark-on-surface">
                Orbit &amp; Guard Sensitivity
              </label>
              <span className="font-mono text-mono-md tabular-nums text-dark-primary">
                {cameraSensitivity}%
              </span>
            </div>
            <input
              id="orbit-sens"
              type="range"
              min={20}
              max={100}
              value={cameraSensitivity}
              onChange={(e) => setCameraSensitivity(Number(e.target.value))}
              className="w-full accent-[#9BCDEF] cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between gap-gutter-md border-t border-dark-outline-variant pt-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-title text-title-md text-dark-on-surface">
                Auto-Equip on Armory Unlock
              </span>
              <span className="font-body text-body-md text-dark-on-surface-variant">
                Immediately equip newly purchased weapons, shields, or finishes.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoEquipUnlock}
              onClick={() => setAutoEquipUnlock((v) => !v)}
              className={
                autoEquipUnlock
                  ? 'px-gutter-md py-gutter-xs rounded bg-dark-primary-container text-dark-on-primary-container border border-dark-primary font-label text-label-md uppercase cursor-pointer'
                  : 'px-gutter-md py-gutter-xs rounded bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant font-label text-label-md uppercase cursor-pointer'
              }
            >
              {autoEquipUnlock ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </div>
      </section>

      <aside
        className="xl:col-span-5 flex flex-col gap-gutter-md p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant"
        aria-label="Audio mixing"
      >
        <h2 className="font-headline text-headline-md text-dark-on-surface">Audio Mix</h2>

        <div className="flex flex-col gap-gutter-md p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <label htmlFor="vol-master" className="font-label text-label-md uppercase text-dark-on-surface">
                Master Volume
              </label>
              <span className="font-mono text-mono-sm tabular-nums text-dark-primary">
                {masterVolume}%
              </span>
            </div>
            <input
              id="vol-master"
              type="range"
              min={0}
              max={100}
              value={masterVolume}
              onChange={(e) => setMasterVolume(Number(e.target.value))}
              className="w-full accent-[#9BCDEF] cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <label htmlFor="vol-sfx" className="font-label text-label-md uppercase text-dark-on-surface">
                Blade Clash &amp; Parry SFX
              </label>
              <span className="font-mono text-mono-sm tabular-nums text-dark-primary">
                {sfxVolume}%
              </span>
            </div>
            <input
              id="vol-sfx"
              type="range"
              min={0}
              max={100}
              value={sfxVolume}
              onChange={(e) => setSfxVolume(Number(e.target.value))}
              className="w-full accent-[#9BCDEF] cursor-pointer"
            />
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handleReset}
            className="px-gutter-md py-gutter-sm rounded bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant hover:border-dark-primary font-label text-label-lg uppercase cursor-pointer"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 px-gutter-lg py-gutter-sm rounded bg-dark-primary-container text-dark-on-primary-container border border-dark-primary hover:bg-dark-primary hover:text-dark-on-primary font-label text-label-lg uppercase cursor-pointer"
          >
            Apply Settings
          </button>
        </div>
      </aside>
    </main>
  );
}
