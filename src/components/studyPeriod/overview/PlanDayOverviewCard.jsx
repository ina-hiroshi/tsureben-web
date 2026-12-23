import { subjectAccentBgClass } from '../../../utils/planUtils';
import { subjectBarColorClass } from '../../../utils/subjectColors';
import { formatActivityValue, relativeBarPercent, intensityClass } from './overviewUtils';
import { SubjectStackedBar } from './SubjectStackedBar';
import { LogDayEntries } from './LogDayEntries';

export function PlanDayOverviewCard({
  item,
  valueKey,
  unitLabel,
  maxValue,
  showEntries = false,
  useHeatmap = false,
  contentVariant = 'none',
  heading,
}) {
  const value = item[valueKey] || 0;
  const hasSubjectBreakdown =
    item.bySubject && Object.values(item.bySubject).some((mins) => mins > 0);

  return (
    <div
      className={`rounded-xl border border-tsure-border p-3 min-w-0 ${
        useHeatmap ? intensityClass(value, maxValue) : 'bg-white'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="shrink-0 w-16 text-center">
          {heading ? (
            <span className="text-sm font-bold text-tsure-primary tabular-nums leading-snug">
              {heading}
            </span>
          ) : (
            <>
              <span className="text-xs text-tsure-muted block">{item.weekday}</span>
              <span className="text-base font-bold text-tsure-primary tabular-nums">{item.label}</span>
            </>
          )}
        </div>
        <div className="flex-1 min-w-0">
          {contentVariant === 'log' ? (
            <>
              <p className="text-base sm:text-lg font-extrabold text-tsure-primary tabular-nums leading-tight mb-2">
                {formatActivityValue(value, valueKey, unitLabel)}
              </p>
              <div className="mt-2">
                {showEntries && item.entries?.length > 0 ? (
                  <LogDayEntries entries={item.entries} className="max-h-none" />
                ) : value === 0 ? (
                  <p className="text-xs text-tsure-muted">記録なし</p>
                ) : null}
              </div>
            </>
          ) : (
            <>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-sm font-semibold text-tsure-primary tabular-nums">
              {formatActivityValue(value, valueKey, unitLabel)}
            </span>
          </div>
          {hasSubjectBreakdown ? (
            <SubjectStackedBar
              bySubject={item.bySubject}
              totalMinutes={value}
              maxMinutes={maxValue}
              dateLabel={item.label}
              valueKey={valueKey}
              unitLabel={unitLabel}
              orientation="horizontal"
            />
          ) : value > 0 ? (
            <div
              className="h-2.5 rounded-full bg-tsure-primary"
              style={{ width: `${relativeBarPercent(value, maxValue)}%` }}
            />
          ) : (
            <div className="h-2.5 w-8 rounded-full bg-tsure-surface-hover" aria-hidden />
          )}
          <div className="mt-2">
          {showEntries && item.entries?.length > 0 && (
              <PlanDayEntries entries={item.entries} className="max-h-none" />
          )}
          {!showEntries && value === 0 && (
            <p className="text-xs text-tsure-muted">
              {useHeatmap ? '記録なし' : contentVariant === 'plan' ? '計画なし' : '記録なし'}
            </p>
          )}
          </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function PlanDayEntries({ entries = [], className = 'max-h-28' }) {
  if (!entries.length) return null;
  const scrollClass = className.includes('max-h-none')
    ? ''
    : 'overflow-y-auto overscroll-y-contain';

  return (
    <ul
      className={`mt-2 w-full space-y-1.5 text-left ${scrollClass} ${className}`}
    >
      {entries.map((entry) => {
        const timeRange =
          entry.start && entry.end ? `${entry.start}–${entry.end}` : entry.start || '—';
        const subjectLine = [entry.subject, entry.topic].filter(Boolean).join(' / ');
        const detail = entry.content || entry.book || '';

        return (
          <li
            key={entry.id}
            className="rounded-md border border-tsure-border bg-tsure-surface/70 px-1.5 py-1"
          >
            <p className="text-xs text-tsure-muted tabular-nums leading-tight">{timeRange}</p>
            <p className="text-xs sm:text-sm font-semibold text-tsure-primary leading-snug">
              <span aria-hidden className={`mr-1 inline-block h-2 w-2 rounded-full align-middle ${subjectAccentBgClass(entry.subject)}`} />
              {subjectLine || '—'}
            </p>
            {detail && (
              <p className="text-xs text-tsure-muted leading-snug line-clamp-3 mt-0.5">
                {detail}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function CompactPlanDayEntries({ entries = [] }) {
  if (!entries.length) return null;

  return (
    <ul className="mt-1 w-full space-y-0.5 text-left overflow-y-auto flex-1 min-h-0">
      {entries.map((entry) => {
        const timeRange =
          entry.start && entry.end ? `${entry.start}–${entry.end}` : entry.start || '—';
        const subjectLine = [entry.subject, entry.topic].filter(Boolean).join(' / ');
        const mins = entry.plannedMinutes || 0;

        return (
          <li key={entry.id} className="flex items-start gap-1 min-w-0 leading-tight">
            <span
              className={`mt-[3px] w-1.5 h-1.5 rounded-full shrink-0 ${subjectBarColorClass(
                entry.subject
              )}`}
              aria-hidden
            />
            <span className="text-[8px] sm:text-[9px] text-tsure-primary min-w-0 break-words">
              <span className="tabular-nums text-tsure-muted">{timeRange}</span>{' '}
              <span className="font-medium">{subjectLine || '—'}</span>{' '}
              <span className="tabular-nums whitespace-nowrap">{mins}分</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
