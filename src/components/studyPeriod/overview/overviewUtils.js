import { formatDuration } from '../../../utils/studyPeriod';

export function formatActivityValue(value, valueKey, unitLabel) {
  if (value <= 0) return '—';
  if (valueKey === 'minutes') return formatDuration(value);
  return `${value}${unitLabel}`;
}

export function formatActivityTitle(dateLabel, value, valueKey, unitLabel, bySubject) {
  const total =
    valueKey === 'minutes' ? formatDuration(value) : `${value}${unitLabel}`;
  const lines = [`${dateLabel} ${total}`];
  if (bySubject) {
    Object.entries(bySubject)
      .filter(([, mins]) => mins > 0)
      .sort((a, b) => b[1] - a[1])
      .forEach(([subject, mins]) => {
        lines.push(`${subject} ${formatDuration(mins)}`);
      });
  }
  return lines.join(' / ');
}

export function relativeBarPercent(value, maxValue) {
  if (!value || !maxValue) return 0;
  return Math.max(12, Math.round((value / maxValue) * 100));
}

export function relativeBarHeight(value, maxValue, maxBarHeight) {
  if (!value || !maxValue) return 0;
  return Math.max(16, Math.round((value / maxValue) * maxBarHeight));
}

export function intensityClass(value, maxValue) {
  if (!value || !maxValue) {
    return 'bg-[#e4d5c5] text-tsure-muted';
  }
  const ratio = value / maxValue;
  if (ratio >= 0.75) return 'bg-white text-tsure-primary';
  if (ratio >= 0.5) return 'bg-tsure-surface-hover text-tsure-primary';
  if (ratio >= 0.25) return 'bg-tsure-surface text-tsure-primary';
  return 'bg-[#e9dccb] text-tsure-primary';
}

export function isMobileViewport() {
  return typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
}

export function formatAchievementRate(actualMinutes, plannedMinutes) {
  if (!plannedMinutes) return null;
  return Math.min(Math.round((actualMinutes / plannedMinutes) * 100), 999);
}

export function monthCellClassName(value, maxValue, showPlanDetails, showLogDetails, hasData) {
  const base =
    'aspect-square min-h-[3rem] md:min-h-0 rounded-lg flex flex-col items-center justify-center text-center px-0.5 min-w-0';
  if (showPlanDetails) {
    if (!hasData) return `${base} bg-tsure-surface-hover text-tsure-muted`;
    return `${base} bg-white text-tsure-primary`;
  }
  if (showLogDetails) {
    if (!hasData) return `${base} bg-tsure-surface-hover text-tsure-muted`;
    return `${base} ${intensityClass(value, maxValue)}`;
  }
  return `${base} ${intensityClass(value, maxValue)}`;
}
