import { useLayoutEffect, useRef, useState } from 'react';
import { advanceMarquee, SCROLL_SPEED, stepOffset, wrapOffset } from '../utils/presenceMarquee';

export default function usePresenceMarquee() {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const originalRef = useRef(null);
  const offsetRef = useRef(0);
  const [copies, setCopies] = useState(1);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const original = originalRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let distance = 0;
    let starts = [];
    let speed = SCROLL_SPEED;
    let frame = null;
    let lastTime;
    let pointer;
    let hovered = viewport.matches(':hover');
    let suppressClick = false;
    let disposed = false;

    function paint() {
      const wrapped = wrapOffset(offsetRef.current, distance);
      track.style.transform = `translate3d(${-wrapped}px, 0, 0)`;
      if (!pointer?.dragging) offsetRef.current = wrapped;
    }

    function canAnimate() {
      return !disposed && distance > 0 && !document.hidden && viewport.clientWidth > 0 &&
        !reducedMotion.matches && !pointer && !hovered && !viewport.matches(':focus-within');
    }

    function tick(now) {
      frame = null;
      if (canAnimate() && lastTime !== undefined) {
        const next = advanceMarquee(offsetRef.current, speed, (now - lastTime) / 1000);
        offsetRef.current = next.offset;
        speed = next.speed;
        paint();
      }
      lastTime = now;
      updateAnimation();
    }

    function updateAnimation() {
      if (canAnimate()) {
        if (frame === null) frame = requestAnimationFrame(tick);
      } else {
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        lastTime = undefined;
      }
    }

    function measure() {
      const bounds = original.getBoundingClientRect();
      if (bounds.width > 0 && viewport.clientWidth > 0) {
        distance = bounds.width;
        starts = Array.from(original.children, chip => chip.getBoundingClientRect().left - bounds.left);
        setCopies(Math.ceil(viewport.clientWidth / distance));
        paint();
      }
      updateAnimation();
    }

    function press(event) {
      if (!event.isPrimary || event.button !== 0 || pointer || !distance) return;
      suppressClick = false;
      if (reducedMotion.matches) speed = SCROLL_SPEED;
      pointer = {
        id: event.pointerId,
        start: event.clientX,
        offset: offsetRef.current,
        x: event.clientX,
        time: event.timeStamp,
        speed: 0,
        dragging: false,
      };
      updateAnimation();
    }

    function move(event) {
      if (pointer?.id !== event.pointerId) return;
      const delta = event.clientX - pointer.start;
      if (!pointer.dragging) {
        if (Math.abs(delta) < 10) return;
        viewport.setPointerCapture(event.pointerId);
        pointer.dragging = true;
        suppressClick = true;
      }
      const elapsed = event.timeStamp - pointer.time;
      if (event.clientX !== pointer.x) {
        if (elapsed > 0) pointer.speed = (pointer.x - event.clientX) * 1000 / elapsed;
        pointer.time = event.timeStamp;
        pointer.x = event.clientX;
      }
      offsetRef.current = pointer.offset - delta;
      paint();
    }

    function release(event) {
      if (pointer?.id !== event.pointerId) return;
      if (pointer.dragging) {
        speed = event.type === 'pointerup' && event.timeStamp - pointer.time < 100
          ? pointer.speed
          : SCROLL_SPEED;
      }
      pointer = undefined;
      paint();
      updateAnimation();
    }

    function loseCapture(event) {
      // Touch starts with implicit capture on the chip. Ignore its capture transfer.
      if (event.target === viewport) release(event);
    }

    function enter(event) {
      if (event.pointerType !== 'mouse') return;
      hovered = true;
      updateAnimation();
    }

    function leave(event) {
      if (event.pointerType !== 'mouse') return;
      hovered = false;
      updateAnimation();
    }

    function focus(event) {
      const chip = event.target;
      if (!pointer && chip.parentElement === original) {
        const bounds = viewport.getBoundingClientRect();
        const chipBounds = chip.getBoundingClientRect();
        if (chipBounds.left < bounds.left || chipBounds.right > bounds.right) {
          const index = Array.from(original.children).indexOf(chip);
          offsetRef.current = starts[index] ?? offsetRef.current;
          paint();
        }
      }
      updateAnimation();
    }

    function blur(event) {
      if (!viewport.contains(event.relatedTarget)) queueMicrotask(updateAnimation);
    }

    function keydown(event) {
      if (!distance || pointer || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      offsetRef.current = stepOffset(offsetRef.current, starts, event.key === 'ArrowRight' ? 1 : -1);
      paint();
    }

    function cancelDragClick(event) {
      if (!suppressClick || !event.detail) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    }

    const listeners = [
      [viewport, 'pointerdown', press],
      [window, 'pointermove', move],
      [window, 'pointerup', release],
      [window, 'pointercancel', release],
      [viewport, 'lostpointercapture', loseCapture],
      [viewport, 'pointerenter', enter],
      [viewport, 'pointerleave', leave],
      [viewport, 'focusin', focus],
      [viewport, 'focusout', blur],
      [viewport, 'keydown', keydown],
      [viewport, 'click', cancelDragClick, true],
      [document, 'visibilitychange', measure],
      [reducedMotion, 'change', updateAnimation],
    ];
    for (const [target, name, handler, options] of listeners) {
      target.addEventListener(name, handler, options);
    }

    const resize = new ResizeObserver(measure);

    // Individual positions can change while the group's total width stays the same.
    const observeChips = () => {
      resize.disconnect();
      resize.observe(viewport);
      resize.observe(original);
      for (const chip of original.children) resize.observe(chip);
      measure();
    };
    const mutations = new MutationObserver(observeChips);
    mutations.observe(original, { childList: true });
    observeChips();

    return () => {
      disposed = true;
      for (const [target, name, handler, options] of listeners) {
        target.removeEventListener(name, handler, options);
      }
      resize.disconnect();
      mutations.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  return { viewportRef, trackRef, originalRef, copies };
}
