import { useLayoutEffect, useRef } from 'react';
import { projectRelease, resistUpward, stepSpring } from '../../utils/spring';

export default function useSheetMotion({ open, present, onClose, onExited, draggable, dialogRef }) {
  const overlayRef = useRef(null);
  const backdropRef = useRef(null);
  const gesture = useRef(null);
  const motion = useRef({ progress: 0, position: null, velocity: 0, frame: 0 });

  useLayoutEffect(() => {
    if (!present) return;
    const overlay = overlayRef.current;
    const panel = dialogRef.current;
    const backdrop = backdropRef.current;
    const state = motion.current;
    const desktop = window.matchMedia('(min-width: 768px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const viewport = window.visualViewport;
    const resize = () => {
      overlay.style.top = `${viewport?.offsetTop ?? 0}px`;
      overlay.style.height = viewport ? `${viewport.height}px` : '100dvh';
      const focused = document.activeElement;
      if (panel.contains(focused) && focused.matches('input, textarea, select, [contenteditable="true"]')) {
        const field = focused.getBoundingClientRect();
        const content = focused.closest('[data-dialog-content]');
        if (content && field.bottom > content.getBoundingClientRect().bottom) {
          content.scrollTop += field.bottom - content.getBoundingClientRect().bottom + 12;
        }
      }
    };

    function paint() {
      if (desktop.matches || reduced.matches) {
        overlay.style.opacity = state.progress;
        backdrop.style.opacity = 0.48;
        panel.style.transform = reduced.matches ? '' : `scale(${0.97 + state.progress * 0.03})`;
      } else {
        state.progress = 1 - Math.min(1, Math.max(0, state.position / panel.offsetHeight));
        overlay.style.opacity = 1;
        backdrop.style.opacity = 0.48 * state.progress;
        panel.style.transform = `translateY(${state.position}px)`;
      }
    }

    function animate() {
      cancelAnimationFrame(state.frame);
      const fade = desktop.matches || reduced.matches;
      const height = panel.offsetHeight;
      const target = open ? 0 : height;
      state.position ??= (1 - state.progress) * height;
      let previous = performance.now();
      function tick(now) {
        const elapsed = Math.max(0, now - previous);
        previous = now;
        if (fade) {
          const delta = elapsed / (reduced.matches ? 200 : 180);
          state.progress = open ? Math.min(1, state.progress + delta) : Math.max(0, state.progress - delta);
          state.position = (1 - state.progress) * height;
        } else {
          Object.assign(state, stepSpring(state.position, state.velocity, target, Math.min(elapsed / 1000, 0.032)));
        }
        paint();
        const done = fade ? state.progress === Number(open) : state.position === target && state.velocity === 0;
        if (!done) state.frame = requestAnimationFrame(tick);
        else if (!open) {
          state.position = null;
          onExited();
        }
      }
      paint();
      state.frame = requestAnimationFrame(tick);
    }

    gesture.current = { state, panel, paint, animate, allowed: () =>
      open && draggable && !desktop.matches && !reduced.matches };
    const changeMode = () => {
      gesture.current.drag = null;
      state.velocity = 0;
      state.position = null;
      animate();
    };
    resize();
    animate();
    desktop.addEventListener('change', changeMode);
    reduced.addEventListener('change', changeMode);
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', resize);
    return () => {
      gesture.current = null;
      cancelAnimationFrame(state.frame);
      desktop.removeEventListener('change', changeMode);
      reduced.removeEventListener('change', changeMode);
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', resize);
    };
  }, [open, present, onExited, draggable, dialogRef]);

  const release = (event) => {
    const current = gesture.current;
    const drag = current?.drag;
    if (!drag || event.pointerId !== drag.id) return;
    current.drag = null;
    const { state, panel, animate } = current;
    if (event.type !== 'pointerup' || event.timeStamp - drag.time > 80) state.velocity = 0;
    if (event.type === 'pointerup' && drag.moving &&
        projectRelease(state.position, state.velocity) > panel.offsetHeight / 2) {
      onClose?.();
    }
    animate();
  };

  return {
    overlayRef,
    backdropRef,
    gripHandlers: {
      onPointerDown(event) {
        const current = gesture.current;
        if (!current?.allowed() || current.drag || !event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        cancelAnimationFrame(current.state.frame);
        current.state.velocity = 0;
        current.drag = {
          id: event.pointerId, start: event.clientY, origin: current.state.position,
          time: event.timeStamp, moving: false,
        };
      },
      onPointerMove(event) {
        const current = gesture.current;
        const drag = current?.drag;
        if (!drag || drag.id !== event.pointerId) return;
        const distance = event.clientY - drag.start;
        if (!drag.moving && Math.abs(distance) < 10) return;
        const next = resistUpward(drag.origin + distance);
        current.state.velocity = (next - current.state.position) * 1000 / Math.max(1, event.timeStamp - drag.time);
        current.state.position = next;
        drag.time = event.timeStamp;
        drag.moving = true;
        current.paint();
      },
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: release,
    },
  };
}
