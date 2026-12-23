export default function SectionHelpButton({ onClick, ariaLabel = '説明を表示', onDark = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={onDark
        ? 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full'
        : 'flex items-center justify-center w-6 h-6 shrink-0 rounded-full border border-tsure-border/80 bg-tsure-surface text-xs font-bold leading-none text-tsure-muted hover:bg-tsure-surface-hover hover:text-tsure-primary'}
    >
      {onDark ? (
        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-tsure-border/60 text-xs font-bold leading-none text-tsure-border">
          ?
        </span>
      ) : '?'}
    </button>
  );
}
