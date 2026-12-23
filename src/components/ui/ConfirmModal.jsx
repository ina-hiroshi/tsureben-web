import { useId, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import useDialogFocus from './useDialogFocus';
import { observeViewport } from './useSheetMotion';

export default function ConfirmModal({
  title,
  message,
  confirmText,
  cancelText,
  tone = 'default',
  onConfirm,
  onCancel,
}) {
  const titleId = useId();
  const overlayRef = useRef(null);
  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    return observeViewport((top, height) => {
      overlay.style.top = `${top}px`;
      overlay.style.height = `${height}px`;
    });
  }, []);
  const { dialogRef, initialFocusRef } = useDialogFocus({ onEscape: onCancel, priority: 110 });
  const confirmClass =
    tone === 'danger'
      ? 'bg-red-700 hover:bg-red-800'
      : 'bg-tsure-primary hover:bg-tsure-muted';

  return createPortal(
    <div
      ref={overlayRef}
      className="fixed inset-x-0 top-0 z-[110] flex items-end sm:items-center justify-center p-4"
      style={{
        paddingTop: 'var(--dialog-toast-clearance, calc(1rem + var(--safe-top)))',
        paddingBottom: 'calc(1rem + var(--safe-bottom))',
      }}
    >
      <button
        type="button"
        className="absolute inset-0 bg-tsure-overlay backdrop-blur-[1px]"
        aria-label="閉じる"
        tabIndex={-1}
        onClick={onCancel}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={dialogRef}
        tabIndex={-1}
        className="relative flex max-h-[calc(100%-var(--safe-bottom))] w-full max-w-md flex-col bg-tsure-surface border border-tsure-border rounded-2xl shadow-2xl overflow-hidden"
        style={{ marginBottom: 'var(--safe-bottom)' }}
      >
        <div className="h-1.5 shrink-0 bg-tsure-primary" />
        <div className="min-h-0 overflow-y-auto p-6">
          <h2 id={titleId} className="text-lg font-bold text-tsure-primary mb-3">
            {title}
          </h2>
          {message && (
            <p className="text-sm text-tsure-primary/90 whitespace-pre-wrap leading-relaxed mb-6">
              {message}
            </p>
          )}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <button
              type="button"
              ref={initialFocusRef}
              onClick={onCancel}
              className="px-4 py-2.5 min-h-touch rounded-xl border border-tsure-border text-tsure-primary hover:bg-tsure-surface-hover font-semibold"
            >
              {cancelText}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className={`px-4 py-2.5 min-h-touch rounded-xl text-white font-semibold shadow ${confirmClass}`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
