import SubSectionTitle from '../ui/SubSectionTitle';
import { WeekStrip } from './overview/WeekStrip';
import { MonthCalendar } from './overview/MonthCalendar';

export default function StudyPeriodActivityOverview({
  items = [],
  periodMode,
  valueKey = 'minutes',
  unitLabel = '分',
  title,
  onDark = false,
  contentVariant = 'none',
  planDailyOverview = [],
}) {
  if (!items.length) return null;

  return (
    <section>
      <SubSectionTitle onDark={onDark}>{title}</SubSectionTitle>
      {periodMode === 'week' ? (
        <WeekStrip
          onDark={onDark}
          items={items}
          valueKey={valueKey}
          unitLabel={unitLabel}
          contentVariant={contentVariant}
          planMinutesByDateKey={Object.fromEntries(
            planDailyOverview.map((item) => [item.dateKey, item.minutes || 0])
          )}
        />
      ) : (
        <MonthCalendar
          onDark={onDark}
          items={items}
          valueKey={valueKey}
          unitLabel={unitLabel}
          contentVariant={contentVariant}
          planDailyOverview={planDailyOverview}
        />
      )}
    </section>
  );
}
