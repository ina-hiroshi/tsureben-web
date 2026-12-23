import { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import StudyPeriodDayDetailModal from '../StudyPeriodDayDetailModal';
import { SUBJECT_BAR_COLORS } from '../../../utils/subjectColors';
import { DAY_LABELS, buildMonthCalendarCells } from '../../../utils/studyPeriod';
import { SubjectLegend } from './SubjectStackedBar';
import { MonthCalendarDayCell } from './MonthCalendarDayCell';

export function MonthCalendar({ items, valueKey, unitLabel, onDark = false, contentVariant = 'none', planDailyOverview = [] }) {
  const captionClass = onDark ? 'text-tsure-border' : 'text-tsure-muted';
  const [selectedDay, setSelectedDay] = useState(null);
  const overviewByDateKey = useMemo(
    () => Object.fromEntries(items.map((item) => [item.dateKey, item])),
    [items]
  );
  const planMinutesByDateKey = useMemo(
    () =>
      Object.fromEntries(
        planDailyOverview.map((item) => [item.dateKey, item.minutes || 0])
      ),
    [planDailyOverview]
  );
  const dateKeys = items.map((item) => item.dateKey);
  const cells = buildMonthCalendarCells(dateKeys, overviewByDateKey);
  const maxValue = Math.max(...items.map((item) => item[valueKey] || 0), 1);
  const monthLabel = dateKeys.length ? dayjs(dateKeys[0]).format('YYYY年M月') : '';
  const showPlanDetails = contentVariant === 'plan';
  const showLogDetails = contentVariant === 'log';
  const detailType = showPlanDetails ? 'plan' : 'log';
  const selectedItem = selectedDay ? overviewByDateKey[selectedDay] : null;
  const legendSubjects = useMemo(() => {
    if (!showPlanDetails && !showLogDetails) return [];
    const set = new Set();
    items.forEach((item) => {
      Object.entries(item.bySubject || {}).forEach(([subject, mins]) => {
        if (mins > 0) set.add(subject);
      });
    });
    return Object.keys(SUBJECT_BAR_COLORS).filter((subject) => set.has(subject)).concat(
      [...set].filter((subject) => !SUBJECT_BAR_COLORS[subject])
    );
  }, [items, showPlanDetails, showLogDetails]);

  return (
    <div>
      <div className="grid grid-cols-7 gap-1 mb-1">
        {DAY_LABELS.map((label) => (
          <div
            key={label}
            className={`text-center text-[11px] font-semibold ${captionClass} py-1`}
          >
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, index) => {
          if (!cell) {
            return <div key={`empty-${index}`} className="aspect-square" aria-hidden />;
          }

          return (
            <MonthCalendarDayCell
              key={cell.dateKey}
              cell={cell}
              valueKey={valueKey}
              unitLabel={unitLabel}
              maxValue={maxValue}
              showPlanDetails={showPlanDetails}
              showLogDetails={showLogDetails}
              plannedMinutes={planMinutesByDateKey[cell.dateKey] || 0}
              onSelectDay={(day) => setSelectedDay(day.dateKey)}
            />
          );
        })}
      </div>
      <p className={`mt-2 text-xs ${captionClass} text-center md:hidden`}>
        日付をタップして{showPlanDetails ? '計画' : '記録'}の詳細を表示
      </p>
      {showPlanDetails ? (
        <>
          <SubjectLegend subjects={legendSubjects} onDark={onDark} />
          <p className={`mt-2 text-xs ${captionClass} text-center`}>{monthLabel} · 予定のある日は白背景</p>
        </>
      ) : showLogDetails ? (
        <>
          <SubjectLegend subjects={legendSubjects} onDark={onDark} />
          <p className={`mt-2 text-xs ${captionClass} text-center hidden md:block`}>
            {monthLabel} · 薄いほど多い · 各日の学習内容を表示
          </p>
          <p className={`mt-2 text-xs ${captionClass} text-center md:hidden`}>
            {monthLabel} · 薄いほど多い
          </p>
        </>
      ) : (
        <p className={`mt-2 text-xs ${captionClass} text-center`}>{monthLabel} · 薄いほど多い</p>
      )}

      <StudyPeriodDayDetailModal
        open={Boolean(selectedDay)}
        onClose={() => setSelectedDay(null)}
        dateKey={selectedDay}
        type={detailType}
        totalMinutes={selectedItem?.minutes || 0}
        entries={selectedItem?.entries || []}
      />
    </div>
  );
}
