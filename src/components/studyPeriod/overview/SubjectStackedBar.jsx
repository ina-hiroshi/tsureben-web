import { subjectBarColorClass } from '../../../utils/subjectColors';
import { formatActivityTitle, relativeBarPercent, relativeBarHeight } from './overviewUtils';

export function SubjectStackedBar({
  bySubject,
  totalMinutes,
  maxMinutes,
  dateLabel,
  valueKey,
  unitLabel,
  maxBarHeight = 56,
  orientation = 'vertical',
}) {
  if (!totalMinutes) {
    if (orientation === 'horizontal') {
      return <div className="h-2.5 w-8 rounded-full bg-tsure-surface-hover" aria-hidden />;
    }
    return <div className="w-5 sm:w-6 h-1.5 rounded-md bg-tsure-surface-hover" aria-hidden />;
  }

  const segments = Object.entries(bySubject || {})
    .filter(([, mins]) => mins > 0)
    .sort((a, b) => b[1] - a[1]);

  if (orientation === 'horizontal') {
    const widthPercent = relativeBarPercent(totalMinutes, maxMinutes);
    return (
      <div
        className="h-2.5 rounded-full overflow-hidden flex bg-tsure-surface-hover"
        style={{ width: `${widthPercent}%` }}
        title={formatActivityTitle(dateLabel, totalMinutes, valueKey, unitLabel, bySubject)}
        role="img"
        aria-label={formatActivityTitle(dateLabel, totalMinutes, valueKey, unitLabel, bySubject)}
      >
        {segments.map(([subject, mins]) => (
          <div
            key={subject}
            className={`h-full ${subjectBarColorClass(subject)}`}
            style={{ flexGrow: mins, flexBasis: 0, minWidth: mins > 0 ? 3 : 0 }}
          />
        ))}
      </div>
    );
  }

  const barHeight = relativeBarHeight(totalMinutes, maxMinutes, maxBarHeight);

  return (
    <div
      className="w-6 rounded-md overflow-hidden flex flex-col-reverse bg-tsure-surface-hover"
      style={{ height: `${barHeight}px` }}
      title={formatActivityTitle(dateLabel, totalMinutes, valueKey, unitLabel, bySubject)}
      role="img"
      aria-label={formatActivityTitle(dateLabel, totalMinutes, valueKey, unitLabel, bySubject)}
    >
      {segments.map(([subject, mins]) => (
        <div
          key={subject}
          className={`w-full ${subjectBarColorClass(subject)}`}
          style={{ flexGrow: mins, flexBasis: 0, minHeight: mins > 0 ? 3 : 0 }}
        />
      ))}
    </div>
  );
}

export function SubjectLegend({ subjects, onDark = false }) {
  if (!subjects.length) return null;

  return (
    <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 mt-3">
      {subjects.map((subject) => (
        <span key={subject} className={`inline-flex items-center gap-1.5 text-xs ${onDark ? 'text-tsure-border' : 'text-tsure-muted'}`}>
          <span className={`w-2.5 h-2.5 rounded-full ${subjectBarColorClass(subject)}`} />
          {subject}
        </span>
      ))}
    </div>
  );
}
