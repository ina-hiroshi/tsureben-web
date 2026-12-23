import { subjectAccentBgClass } from '../../../utils/planUtils';
import { subjectBarColorClass } from '../../../utils/subjectColors';
import { formatDuration } from '../../../utils/studyPeriod';

export function LogDayEntries({ entries = [], className = 'max-h-28' }) {
  if (!entries.length) return null;
  const scrollClass = className.includes('max-h-none')
    ? ''
    : 'overflow-y-auto overscroll-y-contain';

  return (
    <ul
      className={`mt-2 w-full space-y-1.5 text-left ${scrollClass} ${className}`}
    >
      {entries.map((entry) => {
        const subjectLine = [entry.subject, entry.topic].filter(Boolean).join(' / ');
        const detail = entry.content || entry.book || '';
        const mins = entry.duration || 0;

        return (
          <li
            key={entry.id}
            className="rounded-md border border-tsure-border bg-tsure-surface/70 px-1.5 py-1"
          >
            <p className="text-xs text-tsure-muted tabular-nums leading-tight">
              {entry.startTime || '—'} · {formatDuration(mins)}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-tsure-primary leading-snug">
              <span aria-hidden className={`mr-1 inline-block h-2 w-2 rounded-full align-middle ${subjectAccentBgClass(entry.subject)}`} />
              {subjectLine || '—'}
            </p>
            {detail && (
              <p className="text-xs text-tsure-muted leading-snug line-clamp-3 mt-0.5">{detail}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function CompactLogDayEntries({ entries = [], limit }) {
  if (!entries.length) return null;

  const visibleEntries = limit ? entries.slice(0, limit) : entries;

  return (
    <ul className="mt-1 w-full space-y-0.5 text-left overflow-y-auto flex-1 min-h-0">
      {visibleEntries.map((entry) => {
        const subjectLine = [entry.subject, entry.topic].filter(Boolean).join(' / ');
        const mins = entry.duration || 0;

        return (
          <li key={entry.id} className="flex items-start gap-1 min-w-0 leading-tight">
            <span
              className={`mt-[3px] w-1.5 h-1.5 rounded-full shrink-0 ${subjectBarColorClass(
                entry.subject
              )}`}
              aria-hidden
            />
            <span className="text-[8px] sm:text-[9px] text-tsure-primary min-w-0 break-words">
              <span className="tabular-nums text-tsure-muted">{entry.startTime || '—'}</span>{' '}
              <span className="font-medium">{subjectLine || '—'}</span>{' '}
              <span className="tabular-nums whitespace-nowrap">{formatDuration(mins)}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
