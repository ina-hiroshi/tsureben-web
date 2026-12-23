import { ChevronDown, ChevronUp, ListFilter } from 'lucide-react';
import AppIcon from './ui/AppIcon';

export default function MateFilterToggleButton({
  open,
  onToggle,
  hasActive = false,
}) {
  const label = open ? '閉じる' : hasActive ? '絞り込み中' : '絞り込み';
  const ariaLabel = open
    ? '検索・絞り込みを閉じる'
    : hasActive
      ? '検索・絞り込み（条件あり）'
      : '検索・絞り込みを表示';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={ariaLabel}
      className={`inline-flex min-h-touch shrink-0 items-center space-x-1 rounded-lg px-2 text-xs font-semibold transition hover:bg-white/10 ${hasActive ? 'text-tsure-accent' : 'text-tsure-on-primary'}`}
    >
      <AppIcon icon={ListFilter} size="sm" />
      <span>{label}</span>
      <AppIcon
        icon={open ? ChevronUp : ChevronDown}
        size="sm"
      />
    </button>
  );
}
