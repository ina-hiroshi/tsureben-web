export const SCROLL_SPEED = 24;
const DAMPING = 5;

export function wrapOffset(offset, distance) {
  if (distance <= 0) return 0;
  return ((offset % distance) + distance) % distance;
}

export function advanceMarquee(offset, speed, elapsed) {
  const decay = Math.exp(-DAMPING * elapsed);
  const excessSpeed = speed - SCROLL_SPEED;
  return {
    offset: offset + SCROLL_SPEED * elapsed + excessSpeed * (1 - decay) / DAMPING,
    speed: SCROLL_SPEED + excessSpeed * decay,
  };
}

export function stepOffset(offset, starts, direction) {
  if (direction > 0) return starts.find(start => start > offset + 0.01) ?? 0;
  for (let i = starts.length - 1; i >= 0; i -= 1) {
    if (starts[i] < offset - 0.01) return starts[i];
  }
  return starts[starts.length - 1] ?? 0;
}
