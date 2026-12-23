import { useCallback, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import AppIcon from './AppIcon';
import useDialogFocus from './useDialogFocus';
import useSheetMotion from './useSheetMotion';

const PANEL_WIDTH = {
  default: 'md:max-w-lg',
  wide: 'md:max-w-3xl lg:max-w-4xl',
};

function blockInteraction(event) {
  event.preventDefault();
  event.stopPropagation();
}

export default function Modal({
  open,
  onClose,
  title,
  children,
  fullScreenMobile = true,
  size = 'default',
  showHeaderClose = true,
}) {
  const titleId = useId();
  const [retained, setRetained] = useState(null);
  if (open && (!retained || retained.title !== title || retained.children !== children)) {
    setRetained({ title, children });
  }
  const present = open || retained !== null;
  const onExited = useCallback(() => setRetained(null), []);
  const { dialogRef, initialFocusRef } = useDialogFocus({
    active: present,
    interactive: open,
    onEscape: open && showHeaderClose ? onClose : undefined,
  });
  const { overlayRef, backdropRef, gripHandlers } = useSheetMotion({
    open, present, onClose, onExited, draggable: showHeaderClose, dialogRef,
  });

  if (!present) return null;

  return createPortal(
    <div
      ref={overlayRef}
      className="fixed inset-x-0 top-0 z-[100] flex items-end justify-center overflow-hidden md:items-center md:px-4"
      style={{ paddingTop: 'var(--dialog-toast-clearance, 0px)' }}
    >
      <div
        ref={backdropRef}
        className="absolute inset-0 touch-none bg-black"
        onClick={open && showHeaderClose ? onClose : undefined}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={open ? -1 : undefined}
        aria-hidden={!open || undefined}
        inert={!open || undefined}
        onClickCapture={open ? undefined : blockInteraction}
        onKeyDownCapture={open ? undefined : blockInteraction}
        className={`relative flex w-full flex-col overflow-hidden rounded-t-2xl bg-tsure-surface shadow-tsure-raised md:rounded-2xl ${PANEL_WIDTH[size] || PANEL_WIDTH.default} ${fullScreenMobile ? 'h-[90%] md:h-auto' : ''}`}
        style={{
          maxHeight: 'min(90%, calc(100% - var(--safe-top, env(safe-area-inset-top, 0px))))',
          pointerEvents: open ? undefined : 'none',
          paddingBottom: 'var(--safe-bottom, env(safe-area-inset-bottom, 0px))',
        }}
      >
        <header style={{ visibility: open ? undefined : 'hidden' }} className="flex shrink-0 items-center gap-2 border-b border-tsure-border px-4">
          <div
            {...(open && showHeaderClose ? gripHandlers : {})}
            className={`flex min-h-touch flex-1 flex-col justify-center py-2 md:py-3 ${showHeaderClose ? 'touch-none select-none md:touch-auto motion-safe:cursor-grab md:cursor-auto' : ''}`}
          >
            {showHeaderClose && <span aria-hidden="true" className="mb-2 h-1 w-9 self-center rounded-full bg-tsure-muted md:hidden" />}
            <h2 id={titleId} ref={initialFocusRef} tabIndex={-1} className="text-lg font-bold text-tsure-primary">
              {open ? title : retained.title}
            </h2>
          </div>
          {showHeaderClose && (
            <button
              type="button"
              className="flex min-h-touch min-w-touch items-center justify-center rounded-lg text-tsure-primary hover:bg-tsure-surface-hover"
              onClick={open ? onClose : undefined}
              aria-label="閉じる"
            >
              <AppIcon icon={X} size="md" />
            </button>
          )}
        </header>
        <div data-dialog-content style={{ visibility: open ? undefined : 'hidden' }} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
          {open ? children : retained.children}
        </div>
      </div>
    </div>,
    document.body
  );
}
