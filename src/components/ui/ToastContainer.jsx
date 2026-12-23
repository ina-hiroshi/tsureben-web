import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import AppIcon from './AppIcon';
import { useHasDialog } from './useDialogFocus';
import { observeViewport } from './useSheetMotion';

const TYPE_STYLES = {
  success: {
    bar: 'bg-tsure-primary',
    icon: CheckCircle2,
    iconClass: 'text-tsure-primary',
  },
  error: {
    bar: 'bg-red-700',
    icon: AlertCircle,
    iconClass: 'text-red-700',
  },
  warning: {
    bar: 'bg-amber-600',
    icon: AlertCircle,
    iconClass: 'text-amber-600',
  },
  info: {
    bar: 'bg-tsure-muted',
    icon: Info,
    iconClass: 'text-tsure-muted',
  },
};

function ActionToast({ toast, onDismiss, dialogPresent }) {
  const { id, message, action: { actionLabel, onAction, durationMs } } = toast;
  const clock = useRef({ remaining: durationMs, pauses: new Set(), invoked: false });

  useEffect(() => {
    const state = clock.current;
    state.start = () => {
      state.started = performance.now();
      state.timer = window.setTimeout(() => onDismiss(id), state.remaining);
    };
    if (!state.pauses.size) state.start();
    return () => window.clearTimeout(state.timer);
  }, [id, onDismiss]);

  const pause = (reason) => {
    const state = clock.current;
    if (!state.pauses.size) {
      window.clearTimeout(state.timer);
      state.remaining -= performance.now() - (state.started ?? performance.now());
    }
    state.pauses.add(reason);
  };

  const resume = (reason) => {
    const state = clock.current;
    if (state.pauses.delete(reason) && !state.pauses.size) state.start?.();
  };

  return (
    <div
      className="pointer-events-auto flex w-[min(100%,22rem)] items-center gap-3 rounded-xl border-2 border-tsure-border bg-tsure-primary px-3 py-1 text-sm text-tsure-surface shadow-tsure-raised motion-safe:animate-[toastFadeIn_0.25s_ease-out]"
      onPointerEnter={(event) => { if (event.pointerType === 'mouse' || event.pointerType === 'pen') pause('hover'); }}
      onPointerLeave={() => resume('hover')}
      onPointerDown={(event) => {
        if (event.pointerType === 'touch') {
          event.target.setPointerCapture(event.pointerId);
          pause(event.pointerId);
        }
      }}
      onPointerUp={(event) => resume(event.pointerId)}
      onPointerCancel={(event) => resume(event.pointerId)}
      onLostPointerCapture={(event) => resume(event.pointerId)}
      onFocus={() => pause('focus')}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) resume('focus'); }}
    >
      <span role="status" className="min-w-0 flex-1 whitespace-pre-wrap break-words font-medium">{message}</span>
      <button
        type="button"
        tabIndex={dialogPresent ? -1 : undefined}
        className="min-h-touch min-w-touch shrink-0 rounded-lg px-3 font-semibold underline hover:bg-tsure-surface hover:text-tsure-primary"
        onClick={() => {
          if (clock.current.invoked) return;
          clock.current.invoked = true;
          onDismiss(id);
          onAction();
        }}
      >
        {actionLabel}
      </button>
    </div>
  );
}

export default function ToastContainer({ toasts, onDismiss }) {
  const actionStackRef = useRef(null);
  const dialogPresent = useHasDialog();
  const actionToasts = toasts.filter((toast) => toast.action);
  const reserveSpace = dialogPresent && actionToasts.length > 0;

  useLayoutEffect(() => {
    if (!reserveSpace) return;
    const stack = actionStackRef.current;
    const root = document.documentElement;
    const property = '--dialog-toast-clearance';
    const updateClearance = () => {
      root.style.setProperty(property, `calc(var(--safe-top, env(safe-area-inset-top, 0px)) + ${stack.offsetHeight + 24}px)`);
    };
    const resize = new ResizeObserver(updateClearance);
    resize.observe(stack);
    updateClearance();
    const stopObservingViewport = observeViewport((top) => {
      stack.style.setProperty('--toast-viewport-top', `${top}px`);
    });
    return () => {
      stopObservingViewport();
      resize.disconnect();
      stack.style.removeProperty('--toast-viewport-top');
      root.style.removeProperty(property);
    };
  }, [reserveSpace]);

  if (toasts.length === 0) return null;

  return (
    <>
      {createPortal(
        <div
          ref={actionStackRef}
          className="pointer-events-none fixed inset-x-0 z-[115] flex flex-col items-center gap-2 px-4"
          style={dialogPresent
            ? { top: 'calc(var(--toast-viewport-top, 0px) + var(--safe-top, env(safe-area-inset-top, 0px)) + 12px)' }
            : { bottom: 'calc(var(--bottom-chrome, 0px) + 12px)' }}
        >
          {actionToasts.map((toast) => (
            <ActionToast key={toast.id} toast={toast} onDismiss={onDismiss} dialogPresent={dialogPresent} />
          ))}
        </div>,
        document.body
      )}
      <div
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-3 p-4 pointer-events-none"
        style={{
          paddingTop: 'calc(1rem + var(--safe-top))',
          paddingBottom: 'calc(1rem + var(--safe-bottom))',
        }}
        aria-live="polite"
      >
        {toasts.filter((toast) => !toast.action).map((toast) => {
          const style = TYPE_STYLES[toast.type] || TYPE_STYLES.info;
          return (
            <div
              key={toast.id}
              className="pointer-events-auto w-[min(100%,22rem)] bg-white border-2 border-tsure-primary/20 rounded-xl shadow-tsure-raised ring-1 ring-black/10 overflow-hidden motion-safe:animate-[toastFadeIn_0.25s_ease-out]"
            >
              <div className={`h-1 ${style.bar}`} />
              <div className="flex items-start gap-3 p-4">
                <AppIcon icon={style.icon} size="md" className={`mt-0.5 ${style.iconClass}`} />
                <p className="flex-1 text-sm font-medium text-tsure-primary whitespace-pre-wrap leading-relaxed">
                  {toast.message}
                </p>
                <button
                  type="button"
                  onClick={() => onDismiss(toast.id)}
                  className="text-tsure-muted hover:text-tsure-primary shrink-0 min-w-touch min-h-touch flex items-center justify-center"
                  aria-label="閉じる"
                >
                  <AppIcon icon={X} size="sm" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
