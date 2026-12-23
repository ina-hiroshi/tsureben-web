import { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
  Cell,
} from 'recharts';
import dayjs from 'dayjs';
import { getDayRange } from '../services/firestore/logService';
import { shouldUseDemoStudyData, getDemoStudyRangeData } from '../dev/demoStudyData';
import { useDemoSettingsRevision } from '../hooks/useDemoSettings';
import Button from './ui/Button';
import EmptyState from './ui/EmptyState';
import SectionTitle from './ui/SectionTitle';
import { STUDY_TIMELINE_EMPTY } from '../content/emptyStatePresets';

const DAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'];
const MODE_DAYS = { weekly: 7, monthly: 30, sixty: 60 };
const CHART_ACCENT = '#ffa726';
const CHART_BAR = '#5a3e28';
const CHART_GRID = '#c4b5a0';
const CHART_TEXT = '#5a3e28';
const CHART_DARK_BAR = '#ede3d2';
const CHART_AVG = '#8f735a';

function formatDuration(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h > 0) return `${h}時間${m}分`;
  return `${m}分`;
}

function formatYAxisMinutes(value) {
  if (value >= 60) {
    const h = value / 60;
    return Number.isInteger(h) ? `${h}h` : `${h.toFixed(1)}h`;
  }
  return `${value}分`;
}

function computeAverageMinutes(chartData, includeZeroDays) {
  if (!chartData.length) return 0;

  const total = chartData.reduce((sum, d) => sum + d.minutes, 0);
  const divisor = includeZeroDays
    ? chartData.length
    : chartData.filter((d) => d.minutes > 0).length;

  if (!divisor) return 0;
  return Math.round(total / divisor);
}

function buildChartDataFromRange(range, days, today = dayjs()) {
  const result = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = today.subtract(i, 'day');
    const key = d.format('YYYY-MM-DD');
    const minutes = range[key]?.totalMinutes || 0;
    result.push({
      dateKey: key,
      label: d.format('M/D'),
      compactLabel: i === days - 1 || d.date() === 1 ? d.format('M/D') : d.format('D'),
      weekday: DAY_LABELS[d.day()],
      minutes,
      isToday: i === 0,
    });
  }
  return result;
}

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { label, minutes, weekday } = payload[0].payload;
  return (
    <div className="rounded-lg border border-tsure-border bg-tsure-surface px-3 py-2 shadow-tsure-chip text-sm">
      <p className="font-semibold text-tsure-primary">
        {label} {weekday}
      </p>
      <p className="text-tsure-muted tabular-nums">{formatDuration(minutes)}</p>
    </div>
  );
}

export default function StudyTimeLineChart({
  email,
  refreshKey = 0,
  emptyState = STUDY_TIMELINE_EMPTY,
  emptyAction,
  tone = 'surface',
}) {
  const dark = tone === 'dark';
  const ink = dark ? 'text-tsure-on-primary' : 'text-tsure-primary';
  const muted = dark ? 'text-tsure-border' : 'text-tsure-muted';
  const axis = dark ? CHART_GRID : CHART_TEXT;
  const average = dark ? CHART_GRID : CHART_AVG;
  const [chartData, setChartData] = useState([]);
  const [mode, setMode] = useState('weekly');
  const [compactAxis, setCompactAxis] = useState(true);
  const [includeZeroDaysInAverage, setIncludeZeroDaysInAverage] = useState(true);
  const demoRevision = useDemoSettingsRevision();

  useEffect(() => {
    if (!email) return;

    const days = MODE_DAYS[mode] ?? 7;
    const today = dayjs();
    const start = today.subtract(days - 1, 'day').format('YYYY-MM-DD');
    const end = today.format('YYYY-MM-DD');

    let active = true;
    async function load() {
      const range = shouldUseDemoStudyData(email)
        ? getDemoStudyRangeData(email, start, end).logsByDay
        : await getDayRange(email, start, end);
      if (active) setChartData(buildChartDataFromRange(range, days, today));
    }

    load().catch((error) => {
      if (active) setChartData([]);
      console.error('StudyTimeLineChart load error:', error);
    });
    return () => { active = false; };
  }, [email, mode, refreshKey, demoRevision]);

  const { totalMinutes, averageMinutes, hasData } = useMemo(() => {
    const total = chartData.reduce((sum, d) => sum + d.minutes, 0);
    const avg = computeAverageMinutes(chartData, includeZeroDaysInAverage);
    return {
      totalMinutes: total,
      averageMinutes: avg,
      hasData: total > 0,
    };
  }, [chartData, includeZeroDaysInAverage]);

  const xInterval =
    mode === 'weekly' ? 0 : Math.max(0, Math.floor(chartData.length / (mode === 'sixty' ? 8 : 6)) - 1);
  const maxBarSize = mode === 'weekly' ? 28 : mode === 'monthly' ? 12 : 6;

  return (
    <div className="w-full">
      <SectionTitle
        onDark={dark}
        className={dark ? 'min-h-touch md:min-h-[3.5rem]' : ''}
        action={
          <div className="flex gap-1.5">
            <Button
              size="sm"
              className={dark ? 'min-w-touch min-h-touch px-1 motion-reduce:transition-none motion-reduce:active:scale-100' : ''}
              variant={mode === 'weekly' ? (dark ? 'accent' : 'primary') : 'white'}
              onClick={() => setMode('weekly')}
            >
              7日
            </Button>
            <Button
              size="sm"
              className={dark ? 'min-w-touch min-h-touch px-1 motion-reduce:transition-none motion-reduce:active:scale-100' : ''}
              variant={mode === 'monthly' ? (dark ? 'accent' : 'primary') : 'white'}
              onClick={() => setMode('monthly')}
            >
              30日
            </Button>
            <Button
              size="sm"
              className={dark ? 'min-w-touch min-h-touch px-1 motion-reduce:transition-none motion-reduce:active:scale-100' : ''}
              variant={mode === 'sixty' ? (dark ? 'accent' : 'primary') : 'white'}
              onClick={() => setMode('sixty')}
            >
              60日
            </Button>
          </div>
        }
      >
        学習時間の推移
      </SectionTitle>

      <div className="mb-4 grid grid-cols-2 gap-3">
        <div className={dark ? '' : 'rounded-xl border border-tsure-border bg-white px-3 py-2'}>
          <p className={`text-xs ${muted} mb-0.5`}>期間合計</p>
          <p className={`text-base font-bold ${ink} tabular-nums`}>
            {formatDuration(totalMinutes)}
          </p>
        </div>
        <div className={dark ? '' : 'rounded-xl border border-tsure-border bg-white px-3 py-2'}>
          <p className={`text-xs ${muted} mb-0.5`}>1日あたり平均</p>
          <p className={`text-base font-bold ${ink} tabular-nums`}>
            {formatDuration(averageMinutes)}
          </p>
        </div>
      </div>

      <label className="mb-4 flex items-center gap-2.5 cursor-pointer select-none min-h-touch">
        <input
          type="checkbox"
          checked={includeZeroDaysInAverage}
          onChange={(event) => setIncludeZeroDaysInAverage(event.target.checked)}
          className={`h-4 w-4 shrink-0 rounded border-tsure-border ${ink} accent-tsure-accent focus:ring-2 focus:ring-tsure-accent/50`}
        />
        <span className={`text-sm ${ink}`}>平均に学習時間0分の日を含める</span>
      </label>

      {!hasData ? (
        <EmptyState
          {...emptyState}
          action={emptyAction}
          className={dark ? '!border-0 !bg-transparent [&_p]:!text-tsure-border [&_p:first-of-type]:!text-tsure-on-primary [&_ol_span]:!text-tsure-on-primary [&_ol_span:first-child]:!bg-white/10 [&_svg]:text-tsure-border' : ''}
        />
      ) : (
        <>
          <ResponsiveContainer
            width="100%"
            height={mode === 'weekly' ? 200 : 220}
            onResize={(width) => setCompactAxis(width <= 375)}
          >
            <BarChart data={chartData} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={CHART_GRID}
                vertical={false}
                opacity={0.5}
              />
              <XAxis
                dataKey="label"
                axisLine={{ stroke: axis }}
                tickLine={{ stroke: axis }}
                tick={{ fill: axis, fontSize: 12 }}
                interval={compactAxis ? 'preserveStart' : dark && mode === 'weekly' ? 'preserveStartEnd' : xInterval}
                minTickGap={compactAxis ? 12 : undefined}
                tickFormatter={(value) => {
                  const item = chartData.find((d) => d.label === value);
                  if (compactAxis && item) return item.compactLabel;
                  if (mode === 'weekly' && item) return `${value}\n${item.weekday}`;
                  return value;
                }}
              />
              <YAxis
                axisLine={{ stroke: axis }}
                tickLine={{ stroke: axis }}
                tick={{ fill: axis, fontSize: 12 }}
                tickFormatter={formatYAxisMinutes}
                width={40}
                allowDecimals={false}
              />
              <Tooltip isAnimationActive={false} content={<ChartTooltip />} cursor={{ fill: dark ? 'rgba(237, 227, 210, 0.1)' : 'rgba(90, 62, 40, 0.06)' }} />
              {averageMinutes > 0 && (
                <ReferenceLine
                  y={averageMinutes}
                  stroke={average}
                  strokeDasharray="4 4"
                  label={{
                    value: '平均',
                    position: 'insideTopRight',
                    fill: axis,
                    fontSize: 12,
                  }}
                />
              )}
              <Bar dataKey="minutes" radius={[4, 4, 0, 0]} maxBarSize={maxBarSize} isAnimationActive={false}>
                {chartData.map((entry) => (
                  <Cell
                    key={entry.dateKey}
                    fill={entry.isToday ? CHART_ACCENT : (dark ? CHART_DARK_BAR : CHART_BAR)}
                    stroke={entry.isToday ? CHART_ACCENT : 'transparent'}
                    strokeWidth={entry.isToday ? 2 : 0}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className={`mt-2 text-center text-xs ${muted}`}>
            <span className="inline-block w-2.5 h-2.5 rounded-sm bg-tsure-accent align-middle mr-1" />
            オレンジが今日 · 点線は
            {includeZeroDaysInAverage ? '期間の1日平均' : '学習した日の1日平均'}
          </p>
        </>
      )}
    </div>
  );
}
