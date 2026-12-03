import { useEffect, useRef } from 'react';
import type { ArmoryItem } from '../data/armoryData';

interface ConfirmUnlockModalProps {
  item: ArmoryItem | null;
  crowns: number;
  onClose: () => void;
  onConfirm: (item: ArmoryItem) => void;
}

export function ConfirmUnlockModal({
  item,
  crowns,
  onClose,
  onConfirm,
}: ConfirmUnlockModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (item && !dialog.open) {
      dialog.showModal();
    } else if (!item && dialog.open) {
      dialog.close();
    }
  }, [item]);

  const canAfford = item ? crowns >= item.price : false;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="modal-title"
      aria-describedby="modal-desc modal-body"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className="m-auto p-gutter-lg rounded-md bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant max-w-md w-full"
    >
      <header className="flex items-start justify-between gap-gutter-md mb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h2 id="modal-title" className="font-headline text-headline-md text-dark-on-surface">
            Confirm Unlock
          </h2>
          <p id="modal-desc" className="font-body text-body-md text-dark-on-surface-variant">
            Spend Iron Crowns to unlock and equip this item.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="inline-flex items-center justify-center w-8 h-8 rounded text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-container cursor-pointer transition-colors duration-state-change ease-state-change"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            close
          </span>
        </button>
      </header>

      <div
        id="modal-body"
        className="p-gutter-md rounded bg-dark-surface-container-low border border-dark-outline-variant mb-gutter-lg flex items-center justify-between gap-gutter-md"
      >
        <span className="font-title text-title-md text-dark-on-surface">
          {item?.name ?? 'Item Name'}
        </span>
        <span className="font-mono text-mono-md tabular-nums text-accent-brass whitespace-nowrap shrink-0">
          {item ? `${item.price.toLocaleString('en-US')} CR` : '0 CR'}
        </span>
      </div>

      <footer className="flex items-center justify-end gap-gutter-sm">
        <button
          type="button"
          onClick={onClose}
          className="px-gutter-md py-gutter-sm rounded bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant hover:border-dark-primary font-label text-label-lg uppercase cursor-pointer transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!canAfford || !item}
          onClick={() => item && onConfirm(item)}
          className="px-gutter-lg py-gutter-sm rounded bg-dark-primary-container text-dark-on-primary-container border border-dark-primary hover:bg-dark-primary hover:text-dark-on-primary disabled:opacity-50 disabled:cursor-not-allowed font-label text-label-lg uppercase cursor-pointer transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
        >
          Unlock &amp; Equip
        </button>
      </footer>
    </dialog>
  );
}
