/** 外枠の共通見た目（高さ 44px・角丸・枠線） */
export const FIELD_CHROME =
  'w-full min-w-0 h-touch px-3 rounded-xl border border-tsure-border bg-white ' +
  'text-base sm:text-sm text-tsure-primary placeholder:text-tsure-muted';

/** テキスト / SuggestInput / Password 直付け用 */
export const FIELD_CONTROL =
  `${FIELD_CHROME} leading-normal focus:outline-none focus:ring-2 focus:ring-tsure-accent/50`;

/** FilterSelect ボタン等、flex レイアウトが必要なコントロール用 */
export const FIELD_CONTROL_FLEX =
  `${FIELD_CHROME} flex items-center focus:outline-none focus:ring-2 focus:ring-tsure-accent/50`;

/** 時刻入力の外枠（内側 input にフォーカスが移るので focus-within） */
export const FIELD_CONTROL_SHELL =
  `${FIELD_CHROME} flex items-center focus-within:outline-none focus-within:ring-2 focus-within:ring-tsure-accent/50`;

/** 時刻入力の内側コントロール（縦位置は index.css の WebKit 補正で中央寄せ） */
export const FIELD_CONTROL_TIME_INNER =
  'field-time-input w-full min-w-0 border-0 bg-transparent p-0 m-0 ' +
  'text-base sm:text-sm text-tsure-primary [color-scheme:light] ' +
  'focus:outline-none focus:ring-0';

export const FIELD_CONTROL_COMPACT =
  'w-full min-w-0 px-3 py-1.5 rounded-lg border border-tsure-border bg-white text-xs ' +
  'text-tsure-primary placeholder:text-tsure-muted ' +
  'focus:outline-none focus:ring-2 focus:ring-tsure-accent/50';
