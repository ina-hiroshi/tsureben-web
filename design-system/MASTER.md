# TsureBen Design System — Study Room

## Theme
Warm cafe study room. Mobile-first, iOS Capacitor target.

## Colors (Tailwind tokens)
| Token | Hex | Usage |
|-------|-----|-------|
| `tsure-bg` | #4b4039 | Page background |
| `tsure-surface` | #ede3d2 | Cards, modals |
| `tsure-surface-hover` | #f5ebe0 | Hover states |
| `tsure-primary` | #5a3e28 | Primary text, headers |
| `tsure-accent` | #ffa726 | CTA, live indicators |
| `tsure-on-primary` | #ede3d2 | Text on dark/bg |
| `tsure-border` | #c4b5a0 | Borders, secondary text on dark backgrounds |
| `tsure-muted` | #6f5641 | Secondary text on light surfaces |
| `tsure-live` | #ff7043 | Active study pulse |

## Typography
- Logo: `font-script` (Dancing Script)
- Body: Noto Sans JP
- Numbers: `tabular-nums`

## Spacing
- Page padding: `px-4 py-4`
- Card padding: `p-4`
- Section gap: `gap-4` / `space-y-4`

## Elevation (3D shadows, no hover lift)
| Token | Usage |
|-------|-------|
| `shadow-tsure-raised` | Card, NavCard, Modal |
| `shadow-tsure-button` | Button (primary/secondary/accent/danger) |
| `shadow-tsure-chip` | Presence strip chips |

## Touch targets
Minimum 44×44px for all interactive elements.

- `Button`: `touch-action: manipulation`, visible keyboard focus outline, and a 100ms press transition to scale(.97) (scale(.99) for `lg`). Skip the transform with `prefers-reduced-motion`.

## Anti-patterns
- No `#xxxxxx` inline colors — use tokens only
- No `.btn` legacy class
- 自動で流れる表示は「一緒に勉強中」だけ。Respect `prefers-reduced-motion`.
- No direct Firestore calls from pages — use `src/services/firestore/`

## Presence strip (一緒に勉強中)
- Subtle chips matching Card tokens: `bg-tsure-surface`, `border-tsure-border`, `text-tsure-primary` / `text-tsure-muted`, no subject colors, no live Badge
- Screen reader: `sr-only` count text inside component

## Responsive layout

| Breakpoint | Shell | Main content width |
|------------|-------|-------------------|
| &lt; `md` (768px) | `AppHeader` + hamburger dropdown + student `BottomTabBar` | `max-w-2xl` centered |
| ≥ `md` | `AppSidebar` (240px, fixed) + no header | Default: 1040px max, centered. `wide`, `settings`, and `narrow` keep their own widths. |

Shell height on desktop: `md:min-h-dvh` on `PageLayout` (content may extend; page scrolls). Do not force `h-dvh` + inner flex splits that compress sections when height is insufficient.

- Nav config: `src/utils/navConfig.js` (shared by `AppHeader`, `AppSidebar`, and `BottomTabBar`)
- `PageLayout` `contentWidth`: `default` | `wide` (admin) | `settings` | `narrow` (forms)
- Desktop content starts with 32px top padding. Teacher and admin layouts keep their existing top spacing.
- `PageLayout` renders a bold 20px heading with `title`. `showTitle` defaults to false for `wide`.
- Mobile header and tabs use translucent `tsure-bg` with 20px backdrop blur. Use opaque `tsure-bg` for reduced transparency or increased contrast.
- Mobile-only shortcuts: Home `NavCard` grid (`md:hidden`)
- Page-level grids: Home 2-col (`md:`), StudyRecord charts (`lg:`), StudyTimer (`md:`), Mate invite (`lg:`)

## Components (UI Kit)
All pages MUST use: `PageLayout`, `AppHeader`, `AppSidebar` (via PageLayout), `Card`, `Button`, etc.

### Mate list
- `MateList` / `MateListItem` — 連れ勉ユーザー一覧（カード型・responsive grid）
- `FilterSelect` — フィルタ用カスタムプルダウン（Headless UI Listbox、ネイティブ select はフィルタに使わない）

### Button variants
- `primary` — `bg-tsure-primary` on cards / page
- `secondary` — `bg-tsure-primary/15` + `border-tsure-primary/35`（ログアウトの `bg-white/15` と同系。surface カード用）
- ログアウト（sidebar/header）— `bg-white/15` + `border-white/35`（`tsure-bg` 上専用）
- `ghost` — transparent, for dark `tsure-bg` areas only
