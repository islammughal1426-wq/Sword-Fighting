import { useState } from 'react';
import type { ArmoryCategory } from '../data/armoryData';

interface ItemThumbnailProps {
  src: string;
  alt: string;
  category: ArmoryCategory;
  name: string;
}

const CATEGORY_FALLBACK_ICON: Record<ArmoryCategory, string> = {
  weapons: 'swords',
  shields: 'shield',
  armor: 'checkroom',
  finishes: 'auto_fix_high',
};

export function ItemThumbnail({ src, alt, category, name }: ItemThumbnailProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-28 rounded-sm overflow-hidden bg-gradient-to-br from-dark-surface-container to-dark-surface-container-lowest border border-dark-outline-variant flex flex-col items-center justify-center gap-gutter-xs px-gutter-sm text-center">
        <span
          className="material-symbols-outlined text-headline-md text-dark-primary"
          aria-hidden="true"
        >
          {CATEGORY_FALLBACK_ICON[category]}
        </span>
        <span className="font-label text-label-sm text-dark-on-surface-variant truncate max-w-full">
          {name}
        </span>
      </div>
    );
  }

  return (
    <div className="w-full h-28 rounded-sm overflow-hidden bg-dark-surface-container-lowest border border-dark-outline-variant">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
