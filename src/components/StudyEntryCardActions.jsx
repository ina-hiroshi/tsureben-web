import { Pencil, Trash2 } from 'lucide-react';
import { subjectAccentBgClass } from '../utils/planUtils';
import AppIcon from './ui/AppIcon';

export default function StudyEntryCardActions({ entry, onEdit, onDelete, variant = 'card', tone = 'surface' }) {
  if (!onEdit && !onDelete) return null;

  const list = variant === 'list';
  const button = list
    ? 'min-h-touch min-w-touch flex items-center justify-center rounded-lg'
    : 'min-w-touch min-h-touch sm:min-w-[3rem] sm:min-h-[3rem] flex items-center justify-center rounded-lg sm:rounded-xl transition motion-reduce:transition-none';
  const dark = list && tone === 'dark';
  const editColor = dark
    ? 'text-tsure-on-primary hover:bg-white/10'
    : 'text-tsure-muted hover:text-tsure-primary hover:bg-tsure-surface-hover';
  const deleteColor = dark
    ? 'text-red-300 hover:bg-white/10'
    : 'text-red-700 hover:text-red-800 hover:bg-red-50';

  return (
    <div className={list ? 'flex items-center' : 'absolute top-1.5 right-1.5 sm:inset-y-0 sm:top-auto sm:right-1 flex items-center gap-0.5 sm:gap-1 z-10'}>
      {onEdit && (
        <button
          type="button"
          className={`${button} ${editColor}`}
          onClick={() => onEdit(entry)}
          aria-label="編集"
        >
          <AppIcon icon={Pencil} size="sm" className={list ? undefined : "sm:hidden"} />
          {!list && <AppIcon icon={Pencil} size="lg" className="hidden sm:block" />}
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          className={`${button} ${deleteColor}`}
          onClick={() => onDelete(entry)}
          aria-label="削除"
        >
          <AppIcon icon={Trash2} size="sm" className={list ? undefined : "sm:hidden"} />
          {!list && <AppIcon icon={Trash2} size="lg" className="hidden sm:block" />}
        </button>
      )}
    </div>
  );
}

export function StudyEntryListRow({ entry, time, duration, tone, onEdit, onDelete }) {
  const dark = tone === 'dark';
  const muted = dark ? 'text-tsure-border' : 'text-tsure-muted';
  const subject = [entry.subject, entry.topic].filter(Boolean).join(' / ');
  const detail = entry.content || entry.book;
  return (
    <li className={`grid min-h-[58px] grid-cols-[max-content_minmax(0,1fr)_auto] items-center gap-2 py-2 md:grid-cols-[9rem_minmax(0,1fr)_auto] md:gap-4 ${dark ? 'text-tsure-on-primary' : 'text-tsure-primary'}`}>
      <div className="whitespace-nowrap tabular-nums">
        <p className="text-sm font-bold">{time}</p>
        <p className={`text-xs ${muted}`}>{duration}</p>
      </div>
      <div className="grid min-w-0 gap-x-4 md:grid-cols-2 md:items-center">
        <p className="flex min-w-0 items-baseline gap-1.5 break-words text-sm font-bold">
          <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${subjectAccentBgClass(entry.subject)}`} aria-hidden="true" />
          <span className="min-w-0">{subject || '—'}</span>
        </p>
        {detail && <p className={`break-words text-xs md:text-sm ${muted}`}>{detail}</p>}
      </div>
      <StudyEntryCardActions entry={entry} onEdit={onEdit} onDelete={onDelete} variant="list" tone={tone} />
    </li>
  );
}
