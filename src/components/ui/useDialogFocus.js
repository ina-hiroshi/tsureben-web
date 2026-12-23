import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';

const dialogs = [];
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());
const hasDialog = () => dialogs.length > 0;

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useHasDialog() {
  return useSyncExternalStore(subscribe, hasDialog);
}
const focusable = 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable="true"]';

export default function useDialogFocus({ active = true, interactive = true, onEscape, priority = 100 } = {}) {
  const dialogRef = useRef(null);
  const initialFocusRef = useRef(null);
  const escapeRef = useRef(onEscape);
  const interactiveRef = useRef(interactive);

  useLayoutEffect(() => {
    escapeRef.current = onEscape;
  }, [onEscape]);

  useLayoutEffect(() => {
    interactiveRef.current = interactive;
    const panel = dialogRef.current;
    if (!panel) return;
    if (!interactive && panel.contains(document.activeElement)) document.activeElement.blur();
    const highest = dialogs.reduce((top, dialog) =>
      !top || dialog.priority >= top.priority ? dialog : top, null);
    if (interactive && highest?.panel === panel) {
      (initialFocusRef.current || panel).focus({ preventScroll: true });
    }
  }, [interactive]);

  useLayoutEffect(() => {
    if (!active) return;
    const panel = dialogRef.current;
    const entry = { priority, panel, previous: document.activeElement };
    dialogs.push(entry);
    notify();
    const top = () => dialogs.reduce((highest, dialog) =>
      !highest || dialog.priority >= highest.priority ? dialog : highest, null);
    const initial = () => (initialFocusRef.current || panel).focus({ preventScroll: true });
    if (top() === entry && interactiveRef.current) initial();

    const root = document.documentElement;
    const body = document.body;
    const lock = dialogs[0].lock ??= { root: root.style.overflow, body: body.style.overflow };
    root.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    let suggestionEscape;
    const capture = (event) => {
      if (top() === entry && event.key === 'Escape') {
        suggestionEscape = event.target.closest?.('[role="combobox"][aria-expanded="true"]') &&
          panel.contains(event.target);
      }
    };
    const keydown = (event) => {
      if (top() !== entry || event.defaultPrevented || event.isComposing) return;
      if (event.key === 'Escape' && !suggestionEscape && escapeRef.current) {
        event.preventDefault();
        escapeRef.current();
      }
      if (event.key !== 'Tab') return;
      if (!interactiveRef.current) {
        event.preventDefault();
        return;
      }
      const controls = [...panel.querySelectorAll(focusable)].filter((control) =>
        control.tabIndex >= 0 && !control.matches(':disabled') &&
        !control.closest('[inert]') && control.getClientRects().length &&
        getComputedStyle(control).visibility === 'visible');
      const index = controls.indexOf(document.activeElement);
      if (index >= 0 && (event.shiftKey ? index > 0 : index < controls.length - 1)) return;
      event.preventDefault();
      const next = controls[event.shiftKey ? controls.length - 1 : 0];
      if (next) next.focus();
      else initial();
    };
    window.addEventListener('keydown', capture, true);
    window.addEventListener('keydown', keydown);
    return () => {
      const wasTop = top() === entry;
      dialogs.splice(dialogs.indexOf(entry), 1);
      notify();
      window.removeEventListener('keydown', capture, true);
      window.removeEventListener('keydown', keydown);
      for (const dialog of dialogs) {
        if (panel.contains(dialog.previous)) dialog.previous = entry.previous;
      }
      if (dialogs.length) dialogs[0].lock = lock;
      else {
        root.style.overflow = lock.root;
        body.style.overflow = lock.body;
      }
      const next = top();
      if (wasTop) {
        const previous = entry.previous;
        const target = previous?.isConnected && (!next || next.panel.contains(previous))
          ? previous : next?.panel;
        target?.focus({ preventScroll: true });
      }
    };
  }, [active, priority]);

  return { dialogRef, initialFocusRef };
}
