const FREQUENCY = 2 * Math.PI / 0.35;

export function stepSpring(position, velocity, target, seconds) {
  const offset = position - target;
  const slope = velocity + FREQUENCY * offset;
  const decay = Math.exp(-FREQUENCY * seconds);
  const nextOffset = (offset + slope * seconds) * decay;
  const nextVelocity = (velocity - FREQUENCY * slope * seconds) * decay;

  if (offset * nextOffset < 0 || (Math.abs(nextOffset) < 0.4 && Math.abs(nextVelocity) < 4)) {
    return { position: target, velocity: 0 };
  }
  return { position: target + nextOffset, velocity: nextVelocity };
}

export function projectRelease(position, velocity) {
  return position + velocity / 1000 * 0.998 / (1 - 0.998);
}

export function resistUpward(position) {
  return position < 0 ? position / (1 + Math.abs(position) / 48) : position;
}
