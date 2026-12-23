import { useMemo } from 'react';
import { SUBJECT_BAR_COLORS } from '../../../utils/subjectColors';
import { formatDuration } from '../../../utils/studyPeriod';
import { formatActivityValue, formatActivityTitle, relativeBarHeight, intensityClass, formatAchievementRate } from './overviewUtils';
import { SubjectStackedBar, SubjectLegend } from './SubjectStackedBar';
import { PlanDayOverviewCard, PlanDayEntries } from './PlanDayOverviewCard';
import { LogDayEntries } from './LogDayEntries';

const WEEK_DESKTOP_BAR_MAX_HEIGHT = 120;

export function WeekStrip({ items, valueKey, unitLabel, onDark = false, contentVariant = 'none', planMinutesByDateKey = {} }) {
  const maxValue = Math.max(...items.map((item) => item[valueKey] || 0), 1);
  const isPlan = contentVariant === 'plan';
  const isLog = contentVariant === 'log';
  const showRichCells = isPlan || isLog;
  const legendSubjects = useMemo(() => {
    const set = new Set();
    items.forEach((item) => {
      Object.entries(item.bySubject || {}).forEach(([subject, mins]) => {
        if (mins > 0) set.add(subject);
      });
    });
    return Object.keys(SUBJECT_BAR_COLORS).filter((subject) => set.has(subject)).concat(
      [...set].filter((subject) => !SUBJECT_BAR_COLORS[subject])
    );
  }, [items]);

  return (
    <div>
      <div className="md:hidden space-y-2">
        {items.map((item) => (
          <PlanDayOverviewCard
            key={item.dateKey}
            item={item}
            valueKey={valueKey}
            unitLabel={unitLabel}
            maxValue={maxValue}
            showEntries={showRichCells}
            contentVariant={contentVariant}
            useHeatmap={!showRichCells}
          />
        ))}
      </div>

      <div className="hidden md:grid md:grid-cols-7 gap-2">
        {items.map((item) => {
          const value = item[valueKey] || 0;
          const hasSubjectBreakdown =
            item.bySubject && Object.values(item.bySubject).some((mins) => mins > 0);

          if (isLog) {
            const plannedMinutes = planMinutesByDateKey[item.dateKey] || 0;
            const achievementRate = formatAchievementRate(value, plannedMinutes);

            return (
              <div
                key={item.dateKey}
                className="flex flex-col items-stretch rounded-xl border border-tsure-border bg-white px-1.5 py-2 min-w-0"
              >
                <div className="text-center">
                  <span className="text-[10px] sm:text-xs text-tsure-muted">{item.weekday}</span>
                  <span className="block text-xs sm:text-sm font-bold text-tsure-primary tabular-nums">
                    {item.label}
                  </span>
                </div>
                <div className="mt-2 text-center shrink-0">
                  <p className="text-base sm:text-lg font-extrabold text-tsure-primary tabular-nums leading-tight">
                    {formatActivityValue(value, valueKey, unitLabel)}
                  </p>
                  {achievementRate !== null ? (
                    <p
                      className={`text-[10px] sm:text-xs font-bold tabular-nums mt-0.5 ${
                        achievementRate >= 100 ? 'text-green-800' : 'text-tsure-primary'
                      }`}
                    >
                      達成 {achievementRate}%
                    </p>
                  ) : value > 0 ? (
                    <p className="text-[10px] text-tsure-muted mt-0.5">計画なし</p>
                  ) : null}
                  {plannedMinutes > 0 && (
                    <p className="text-[10px] text-tsure-muted tabular-nums mt-0.5">
                      予定 {formatDuration(plannedMinutes)}
                    </p>
                  )}
                </div>
                <LogDayEntries entries={item.entries} className="max-h-none mt-2" />
              </div>
            );
          }

          return (
            <div
              key={item.dateKey}
              className={`flex flex-col items-stretch rounded-xl border border-tsure-border px-1.5 py-2 min-w-0 ${
                isPlan ? 'bg-white' : intensityClass(value, maxValue)
              }`}
            >
              <div className="text-center">
                <span className="text-[10px] sm:text-xs text-tsure-muted">{item.weekday}</span>
                <span className="block text-xs sm:text-sm font-bold text-tsure-primary tabular-nums">
                  {item.label}
                </span>
              </div>
              <div className="mt-2 h-32 w-full flex items-end justify-center shrink-0">
                {hasSubjectBreakdown ? (
                  <SubjectStackedBar
                    bySubject={item.bySubject}
                    totalMinutes={value}
                    maxMinutes={maxValue}
                    dateLabel={item.label}
                    valueKey={valueKey}
                    unitLabel={unitLabel}
                    maxBarHeight={WEEK_DESKTOP_BAR_MAX_HEIGHT}
                  />
                ) : (
                  <div
                    className={`w-6 rounded-md transition-all ${
                      value > 0 ? 'bg-tsure-primary' : 'bg-tsure-surface-hover'
                    }`}
                    style={{
                      height: `${value > 0 ? relativeBarHeight(value, maxValue, WEEK_DESKTOP_BAR_MAX_HEIGHT) : 6}px`,
                    }}
                    title={formatActivityTitle(item.label, value, valueKey, unitLabel)}
                  />
                )}
              </div>
              <span className="mt-1.5 text-[11px] sm:text-xs font-semibold text-tsure-primary tabular-nums text-center leading-tight shrink-0">
                {formatActivityValue(value, valueKey, unitLabel)}
              </span>
              {isPlan && (
                <PlanDayEntries entries={item.entries} className="max-h-none" />
              )}
            </div>
          );
        })}
      </div>
      {(isPlan || isLog) && <SubjectLegend subjects={legendSubjects} onDark={onDark} />}
    </div>
  );
}
