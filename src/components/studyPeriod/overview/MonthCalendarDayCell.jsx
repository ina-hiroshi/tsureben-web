import dayjs from 'dayjs';
import { subjectBarColorClass } from '../../../utils/subjectColors';
import { formatDuration } from '../../../utils/studyPeriod';
import { formatActivityTitle, relativeBarPercent, intensityClass, isMobileViewport, formatAchievementRate, monthCellClassName } from './overviewUtils';
import { CompactPlanDayEntries } from './PlanDayOverviewCard';
import { CompactLogDayEntries } from './LogDayEntries';

function MonthLogDesktopCellContent({ dayNumber, value, entries, plannedMinutes = 0 }) {
  const achievementRate = formatAchievementRate(value, plannedMinutes);

  return (
    <>
      <div className="flex items-start justify-between gap-1 shrink-0">
        <span className="text-[11px] sm:text-xs font-bold tabular-nums leading-none">
          {dayNumber}
        </span>
        {achievementRate !== null ? (
          <span
            className={`text-xs font-bold tabular-nums leading-none ${
              achievementRate >= 100 ? 'text-green-800' : 'text-tsure-primary'
            }`}
          >
            達成 {achievementRate}%
          </span>
        ) : value > 0 ? (
          <span className="text-[8px] sm:text-[9px] text-tsure-muted leading-none">計画なし</span>
        ) : null}
      </div>
      {value > 0 ? (
        <p className="text-sm sm:text-base font-extrabold text-tsure-primary tabular-nums leading-tight mt-1 shrink-0">
          {formatDuration(value)}
        </p>
      ) : (
        <p className="text-xs text-tsure-muted mt-1 shrink-0">記録なし</p>
      )}
      {plannedMinutes > 0 && (
        <p className="text-[8px] sm:text-[9px] text-tsure-muted tabular-nums leading-none mt-0.5 shrink-0">
          予定 {formatDuration(plannedMinutes)}
        </p>
      )}
      <CompactLogDayEntries entries={entries} />
    </>
  );
}

function MonthHeatmapCellContent({
  dayNumber,
  value,
  valueKey,
  unitLabel,
  subjectEntries,
  maxValue,
  plannedMinutes = 0,
  showBars = true,
}) {
  const compactDuration = valueKey === 'minutes'
    ? `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`
    : `${value}${unitLabel}`;
  const barWidthPercent = relativeBarPercent(value, maxValue);
  const achievementRate = formatAchievementRate(value, plannedMinutes);

  return (
    <>
      <span className="text-[11px] sm:text-xs font-bold tabular-nums leading-none">
        {dayNumber}
      </span>
      {value > 0 && (
        <>
          <span className="md:hidden text-xs font-extrabold tabular-nums mt-0.5 leading-none whitespace-nowrap">
            {compactDuration}
          </span>
          <span className="hidden md:inline text-xs font-extrabold tabular-nums mt-0.5 leading-none">
            {valueKey === 'minutes' ? formatDuration(value) : `${value}${unitLabel}`}
          </span>
          {achievementRate !== null && (
            <span
              className={`text-[11px] md:text-xs font-bold tabular-nums mt-0.5 leading-none whitespace-nowrap ${
                achievementRate >= 100 ? 'text-green-800' : 'text-tsure-primary'
              }`}
            >
              <span className="hidden md:inline">達成 </span>{achievementRate}%
            </span>
          )}
          {showBars &&
            (subjectEntries.length > 0 ? (
              <div
                className="mt-1 flex h-1 rounded-full overflow-hidden bg-tsure-surface-hover"
                style={{ width: `${barWidthPercent}%` }}
              >
                {subjectEntries
                  .sort((a, b) => b[1] - a[1])
                  .map(([subject, mins]) => (
                    <div
                      key={subject}
                      className={subjectBarColorClass(subject)}
                      style={{ flexGrow: mins, flexBasis: 0, minWidth: mins > 0 ? 2 : 0 }}
                    />
                  ))}
              </div>
            ) : (
              <div
                className="mt-1 h-1 rounded-full bg-tsure-primary"
                style={{ width: `${barWidthPercent}%` }}
              />
            ))}
        </>
      )}
    </>
  );
}

export function MonthCalendarDayCell({
  cell,
  valueKey,
  unitLabel,
  maxValue,
  showPlanDetails,
  showLogDetails,
  plannedMinutes = 0,
  onSelectDay,
}) {
  const value = cell[valueKey] || 0;
  const achievementRate = formatAchievementRate(value, plannedMinutes);
  const dayNumber = dayjs(cell.dateKey).date();
  const entries = cell.entries || [];
  const hasPlanEntries = showPlanDetails && entries.length > 0;
  const hasLogEntries = showLogDetails && entries.length > 0;
  const subjectEntries = Object.entries(cell.bySubject || {}).filter(([, mins]) => mins > 0);
  const hasData = value > 0 || entries.length > 0;
  const title = formatActivityTitle(
    dayjs(cell.dateKey).format('M/D'),
    value,
    valueKey,
    unitLabel,
    cell.bySubject
  );

  const cellClassName = monthCellClassName(
    value,
    maxValue,
    showPlanDetails,
    showLogDetails,
    hasData
  );

  const handleSelect = () => {
    if (!hasData || !isMobileViewport()) return;
    onSelectDay(cell);
  };

  if (hasPlanEntries) {
    return (
      <button
        type="button"
        className={`aspect-square min-h-[3rem] md:min-h-0 rounded-lg min-w-0 overflow-hidden text-left transition active:scale-[0.97] md:active:scale-100 ${
          hasData ? 'cursor-pointer md:cursor-default' : 'cursor-default'
        }`}
        title={title}
        aria-label={`${dayNumber}日の計画を表示`}
        onClick={handleSelect}
        disabled={!hasData}
      >
        <span className={`md:hidden h-full w-full ${cellClassName}`}>
          <MonthHeatmapCellContent
            dayNumber={dayNumber}
            value={value}
            valueKey={valueKey}
            unitLabel={unitLabel}
            subjectEntries={subjectEntries}
            maxValue={maxValue}
          />
        </span>
        <span className="hidden md:flex h-full w-full flex-col bg-white text-tsure-primary px-1 py-1 min-w-0 overflow-hidden">
          <span className="text-[11px] sm:text-xs font-bold tabular-nums leading-none shrink-0">
            {dayNumber}
          </span>
          <CompactPlanDayEntries entries={entries} />
        </span>
      </button>
    );
  }

  if (hasLogEntries || (showLogDetails && hasData)) {
    return (
      <button
        type="button"
        className={`aspect-square min-h-[3rem] md:min-h-0 rounded-lg min-w-0 overflow-hidden text-left transition active:scale-[0.97] md:active:scale-100 ${
          hasData ? 'cursor-pointer md:cursor-default' : 'cursor-default'
        }`}
        title={title}
        aria-label={`${dayNumber}日の記録を表示${achievementRate === null ? '' : `、達成 ${achievementRate}%`}`}
        onClick={handleSelect}
        disabled={!hasData}
      >
        <span
          className={`md:hidden h-full w-full ${monthCellClassName(
            value,
            maxValue,
            false,
            false,
            hasData
          )}`}
        >
          <MonthHeatmapCellContent
            dayNumber={dayNumber}
            value={value}
            valueKey={valueKey}
            unitLabel={unitLabel}
            subjectEntries={subjectEntries}
            maxValue={maxValue}
            plannedMinutes={plannedMinutes}
            showBars={false}
          />
        </span>
        <span
          className={`hidden md:flex h-full w-full flex-col px-1 py-1 min-w-0 overflow-hidden ${intensityClass(
            value,
            maxValue
          )}`}
        >
          <MonthLogDesktopCellContent
            dayNumber={dayNumber}
            value={value}
            entries={entries}
            plannedMinutes={plannedMinutes}
          />
        </span>
      </button>
    );
  }

  if (hasData) {
    return (
      <button
        type="button"
        className={`${cellClassName} transition active:scale-[0.97] md:active:scale-100 cursor-pointer md:cursor-default`}
        title={title}
        aria-label={`${dayNumber}日の${showPlanDetails ? '計画' : '記録'}を表示`}
        onClick={handleSelect}
      >
        <MonthHeatmapCellContent
          dayNumber={dayNumber}
          value={value}
          valueKey={valueKey}
          unitLabel={unitLabel}
          subjectEntries={subjectEntries}
          maxValue={maxValue}
        />
      </button>
    );
  }

  return (
    <div className={cellClassName} title={title}>
      <MonthHeatmapCellContent
        dayNumber={dayNumber}
        value={value}
        valueKey={valueKey}
        unitLabel={unitLabel}
        subjectEntries={subjectEntries}
        maxValue={maxValue}
      />
    </div>
  );
}
