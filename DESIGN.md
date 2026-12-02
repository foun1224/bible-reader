---
name: 你的人生 Bible Reader — Editorial Sanctuary
description: >-
  A calm, tactile editorial design language for Traditional Chinese scripture reading,
  daily devotionals, and biblical history study. Warm linen parchment surfaces,
  high-craft Noto Serif TC long-form typography paired with crisp Noto Sans TC UI chrome,
  botanical sage interaction accents, and tonal paper layering replace utility-bar clutter
  and gamified dashboards with a quiet sanctuary for focused reading and chapter-end reflection.
colors:
  primary: "#3D6147"
  primary-hover: "#32523B"
  primary-soft: "#E7EFE8"
  on-primary: "#FDFBF7"
  secondary: "#8C5A2B"
  secondary-soft: "#F4E8D8"
  canvas: "#F7F4EE"
  surface: "#EFECE4"
  surface-elevated: "#FDFBF7"
  border-subtle: "#E2DCD2"
  border-strong: "#C9C0B3"
  text-primary: "#262320"
  text-secondary: "#59534C"
  text-muted: "#6E675E"
  read-marker: "#D8CEC0"
  danger: "#9E3B33"
  highlight-important: "#F3E5C3"
  highlight-important-ink: "#A37222"
  highlight-comfort: "#DCEAD9"
  highlight-comfort-ink: "#3D6147"
  highlight-question: "#DCE7F0"
  highlight-question-ink: "#3B6280"
  highlight-prayer: "#F2DFE0"
  highlight-prayer-ink: "#8F474E"
  dark-canvas: "#161513"
  dark-surface: "#1E1C19"
  dark-surface-elevated: "#26231F"
  dark-border-subtle: "#312D28"
  dark-border-strong: "#474139"
  dark-text-primary: "#EAE4D8"
  dark-text-secondary: "#B3ABA0"
  dark-text-muted: "#8E867B"
  dark-primary: "#82B68F"
  dark-on-primary: "#141D16"
  dark-secondary: "#D6A16B"
  dark-read-marker: "#3B342B"
  dark-highlight-important: "#3B311E"
  dark-highlight-comfort: "#223326"
  dark-highlight-question: "#202F3B"
  dark-highlight-prayer: "#3A2629"
typography:
  chapter-title:
    fontFamily: '"Noto Serif TC", Georgia, serif'
    fontSize: 30px
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: 0.02em
  section-heading:
    fontFamily: '"Noto Serif TC", Georgia, serif'
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.45
    letterSpacing: 0.01em
  scripture-body-md:
    fontFamily: '"Noto Serif TC", Georgia, serif'
    fontSize: 19px
    fontWeight: 400
    lineHeight: 1.95
    letterSpacing: 0.015em
  scripture-body-lg:
    fontFamily: '"Noto Serif TC", Georgia, serif'
    fontSize: 21px
    fontWeight: 400
    lineHeight: 2.05
    letterSpacing: 0.015em
  scripture-body-xl:
    fontFamily: '"Noto Serif TC", Georgia, serif'
    fontSize: 24px
    fontWeight: 400
    lineHeight: 2.15
    letterSpacing: 0.015em
  verse-number:
    fontFamily: '"TASA Orbiter", "Noto Sans TC", sans-serif'
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.0
    letterSpacing: 0.02em
  editorial-body:
    fontFamily: '"Noto Serif TC", Georgia, serif'
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.9
    letterSpacing: 0.01em
  ui-title:
    fontFamily: '"Noto Sans TC", "TASA Orbiter", sans-serif'
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 0em
  ui-body:
    fontFamily: '"Noto Sans TC", "TASA Orbiter", sans-serif'
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0em
  ui-label:
    fontFamily: '"Noto Sans TC", "TASA Orbiter", sans-serif'
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0.02em
  overline:
    fontFamily: '"TASA Orbiter", "Noto Sans TC", sans-serif'
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0.16em
rounded:
  none: 0px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  sheet: 20px
  pill: 9999px
spacing:
  2xs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
components:
  primary-button:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.ui-body}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
    height: 40px
  ghost-icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.pill}"
    padding: "8px"
    height: 40px
  mode-segment:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.ui-body}"
    rounded: "{rounded.pill}"
    padding: "4px"
    height: 36px
  mode-segment-active:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.primary}"
    typography: "{typography.ui-body}"
    rounded: "{rounded.pill}"
    padding: "6px 14px"
    height: 28px
  manuscript-card:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  book-chip:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary}"
    typography: "{typography.ui-label}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
    height: 32px
  reflection-journal:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.text-primary}"
    typography: "{typography.editorial-body}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  bottom-nav:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.text-muted}"
    typography: "{typography.ui-label}"
    height: 56px
---

# 你的人生 Bible Reader — Design System (`DESIGN.md`)

## Overview

**Editorial Sanctuary（靜謐紙頁書房）** — A quiet, book-first design language crafted for Traditional Chinese scripture reading, daily devotionals, and historical study.

The product follows one guiding promise:

> 先專注經文，再整理領受，最後留下可回看的默想痕跡。

Every visual choice prioritizes unhurried reading, low cognitive load, and paper-like tactility over app chrome or productivity mechanics. Rather than feeling like a SaaS dashboard, habit tracker, or social feed, the interface should feel like opening a finely printed cloth-bound study Bible beside a warm desk lamp:

- **Two Primary Modes Only**: `經文` (Scripture) and `領受` (Daily Devotional). Historical timelines, book backgrounds, church history, church music history, creeds, Lord's Prayer studies, courses, and reading review live cleanly as secondary editorial destinations without competing at the top level.
- **Editorial Dual-Voice Typography**: Classic Traditional Chinese serif (`Noto Serif TC`) owns sacred text, prayers, and historical prose; crisp humanist sans (`Noto Sans TC` + `TASA Orbiter`) owns navigation, labels, dates, and controls so interface chrome stays whisper-quiet and legible at small sizes.
- **Warm Material Continuity**: Both Light (Warm Linen Parchment) and Dark (Warm Candlelit Obsidian) share a warm organic undertone—eliminating cold blue-gray dark surfaces—and rely on tonal layering and hairlines instead of heavy drop shadows.
- **Quiet Emotional Pacing**: Reflection happens *after* reading a chapter in generous breathing room, never in a competing side panel. Completion is recorded gently without streaks, badges, or celebratory popups.

---

## Colors

All color pairs are calibrated to pass **WCAG AA (≥ 4.5:1)** for normal text and **WCAG AAA (≥ 10:1)** for primary scripture text—including over every highlight wash.

### Light Mode — Warm Linen Parchment

- **Canvas (`#F7F4EE`)**: Primary reading background; subtly warmer and softer than pure white to prevent glare during long reading sessions. Pairs with a barely perceptible paper-grain overlay (3% opacity).
- **Surface (`#EFECE4`)**: Recessed tonal layer for the desktop scripture index sidebar, segmented control wells, and secondary callout strips.
- **Surface Elevated (`#FDFBF7`)**: Soft ivory sheet for active segmented tabs, editorial study cards, reading settings popovers, and chapter-end journal paper.
- **Primary — Quiet Sage (`#3D6147`)**: Sole primary interactive color for active navigation state, scripture citations, focus rings, and primary links. Deepened from earlier `#4F7358` to achieve **6.38:1** contrast on canvas.
- **Primary Soft (`#E7EFE8`)**: Low-saturation botanical tint for book reference chips, subtle active pills, and gentle hover fills.
- **Secondary — Warm Ochre (`#8C5A2B`)**: Editorial secondary accent for historical period markers, bookmark indicators, devotional date emphasis, and subtle calligraphic rules (**5.30:1** on canvas). Never used as a loud CTA or warning.
- **Ink Hierarchy**:
  - **Text Primary (`#262320`)**: Warm charcoal ink for scripture verses and headings (**14.24:1** AAA).
  - **Text Secondary (`#59534C`)**: Balanced umber for devotional hints, timeline summaries, and secondary icons (**6.91:1** AA).
  - **Text Muted (`#6E675E`)**: Replaces low-contrast `#A09890`; used for overlines, date ranges, and quiet metadata while maintaining **5.08:1** AA on canvas and **4.73:1** AA on surface.
- **Hairlines**: `border-subtle` (`#E2DCD2`) for quiet structural dividers; `border-strong` (`#C9C0B3`) for focused inputs and subtle tactile edges.
- **Read Marker (`#D8CEC0`)**: Low-chroma warm stone indicator for completed chapters in the sidebar and chapter grid—present when sought, invisible while reading.

### Dark Mode — Warm Candlelit Obsidian

Replaces earlier cool slate tones (`#17191E` / `#2E3240`) with warm charcoal-umber surfaces so switching themes preserves the same paper sanctuary mood:

- **Dark Canvas (`#161513`)**, **Dark Surface (`#1E1C19`)**, **Dark Surface Elevated (`#26231F`)**.
- **Dark Borders**: `dark-border-subtle` (`#312D28`) and `dark-border-strong` (`#474139`).
- **Dark Inks**: `dark-text-primary` (`#EAE4D8`, **14.41:1** AAA), `dark-text-secondary` (`#B3ABA0`, **8.04:1** AAA), `dark-text-muted` (`#8E867B`, **5.08:1** AA).
- **Dark Accents**: `dark-primary` (`#82B68F`, **7.85:1** AAA) and `dark-secondary` (`#D6A16B`, **7.97:1** AAA).

### Semantic Highlight Washes (Unified Across Scripture & Devotional)

Both `Reader` and `MainDevotional` must share identical watercolor-wash highlight tokens so annotations feel like translucent ink on paper:

| Meaning | Label | Light Wash | Light Ink Dot | Dark Wash |
| :--- | :--- | :--- | :--- | :--- |
| Important | 重要 | `#F3E5C3` | `#A37222` | `#3B311E` |
| Comfort | 安慰 | `#DCEAD9` | `#3D6147` | `#223326` |
| Question | 疑問 | `#DCE7F0` | `#3B6280` | `#202F3B` |
| Prayer | 禱告 | `#F2DFE0` | `#8F474E` | `#3A2629` |

---

## Typography

A deliberate **Editorial Serif + Quiet UI Sans** pairing solves visual friction between long-form Traditional Chinese reading and dense navigation chrome:

1. **Reading & Editorial Voice — `Noto Serif TC`**
   - Used for chapter headings, scripture verses, devotional reflections, prayers, primary historical quotes, and chapter-end journal writing.
   - **Chapter Title**: `30px` / weight `500` / line-height `1.35` / tracking `0.02em`. Clear and dignified, never oversized hero marketing text.
   - **Scripture Body**: Three user-selectable sizes (`19px`, `21px`, `24px`), weight `400`, letter-spacing capped at `0.015em` (never exceeding `0.02em` for Traditional Chinese readability).
   - **Line Spacing Modes**: Comfortable (`1.95`–`2.05`) and Loose (`2.35`–`2.45`) with `14px`–`18px` vertical cadence between verses.
   - **Editorial Prose** (Devotional, Timeline Deep Dive, Church History, Creeds): `16px` / line-height `1.9`.

2. **Interface & Navigation Voice — `Noto Sans TC` + `TASA Orbiter`**
   - Used for top toolbar, sidebar book/chapter index, mobile bottom navigation, search results, settings popovers, buttons, and metadata chips.
   - **Sidebar Scale**: Book names at `14px` (regular, `500` when active), section headers at `11px` (`600`, tracking `0.16em`), chapter grid buttons at `14px` inside `≥ 36px` cells. Never exceed `15px` in the sidebar so navigation never competes with scripture.
   - **Verse Numbers & Dates**: `TASA Orbiter` (`12px`, `font-variant-numeric: tabular-nums`), rendered as subtle superscript or margin index numerals that can be toggled between `show`, `fade` (45% opacity), and `hide`.

---

## Layout

### Reading Column & Breathing Room

- **Scripture Reading Column**: Centered single column constrained to **`660px`–`720px`** (`max-w-[44rem]`), generous horizontal padding (`24px` mobile, `48px` desktop) and generous top/bottom margin so the first verse greets the reader with calm whitespace.
- **Editorial Study Column** (Devotional, Timeline, Church History, Creeds, Lord's Prayer, Book Background): Constrained to **`720px`–`760px`** (`max-w-[47.5rem]`) with clear section spacing (`32px`–`48px` between blocks).

### Desktop Structure (`≥ 768px`)

- **Left Index Rail (`272px` fixed width)**: Pure scripture navigation (`舊約` / `新約` / `雅煞珥書`, book search, current location pill, expandable chapter grid, subtle `簡介` / `課程` entry links). Visually separated by tonal shift (`surface` vs `canvas`) plus a `1px` `border-subtle` edge. Hidden in Immersive Mode and collapsed cleanly when viewing standalone editorial guides if desired.
- **Top Environment Bar (`56px` height)**: Quiet single-row header on `canvas/92` with subtle backdrop blur:
  - Left: Current location / breadcrumb (clickable to open chapter grid on compact screens)
  - Center: Two-option `經文 / 領受` segmented pill
  - Right: Context-aware utility icons (`40×40px` consistent hit targets)—Search, Reading Settings, Immersive Mode (scripture mode only), and More Menu.

### Mobile Structure (`< 768px`)

- **Quiet Top Bar (`52px` height)**: Only three elements—`目錄` drawer trigger (left), current chapter or mode label (center), and `更多` menu (right). Search and Reading Settings open as clean bottom sheets to prevent cramped icon rows.
- **Fixed Bottom Mode Bar (`56px` + `env(safe-area-inset-bottom)`)**: Two spacious tabs (`經文`, `靈修`) with `48px+` touch targets, a subtle `2px` top sage indicator bar, and guaranteed `80px+` bottom spacer on all scrollable views so content never clips behind the bar on iOS.

### Chapter-End Reading Rhythm (Peak-End Flow)

After the final verse of a chapter, vertical space (`56px`) and a delicate centered ornamental hairline transition the reader into three calm beats:

1. **本章默想 (Chapter Reflection)**: Paper-like borderless writing area that reveals a subtle edge only on focus; auto-saves quietly with a muted `已記錄` state.
2. **本章劃線 (Chapter Highlights)**: Clean annotated verse excerpts with a thin left semantic color bar (no heavy card boxes); quiet empty state without nagging prompts.
3. **靜謐導航 (Chapter Navigation)**: Previous / Next chapter links with a understated text action (`記錄已讀` → `已記錄這次閱讀`) positioned *below* reflection so completion never interrupts meditation.

---

## Elevation & Depth

Depth is expressed primarily through **tonal paper layering and `1px` warm hairlines** rather than drop shadows.

- **Level 0 — Recessed Index (`surface`)**: Sidebar rail, segmented track, secondary info wells. No shadow.
- **Level 1 — Reading Canvas (`canvas`)**: Main reading scroll area. No shadow.
- **Level 2 — Paper Sheet (`surface-elevated` + `1px border-subtle`)**: Editorial study cards (Timeline periods, Devotional prayer block, Church History cards), chapter-end reflection sheet. No shadow at rest; subtle border shift to `border-strong` on hover.
- **Level 3 — Floating Controls (Popover / Highlight Toolbar / Bottom Sheet)**: `surface-elevated` + `1px border-subtle` + single soft warm ambient shadow (`0 12px 32px -8px rgba(38, 35, 32, 0.12)` in light mode; `0 16px 36px -8px rgba(0, 0, 0, 0.45)` in dark mode). Floating highlight picker appears inline near the tapped verse; mobile popovers use `fixed` positioning with a soft `rgba(38, 35, 32, 0.24)` backdrop to prevent iOS touch clipping.

### Motion Principles

- Restrained, paper-like easing: `cubic-bezier(0.22, 1, 0.36, 1)` at `160ms`–`220ms` for popovers and bottom sheets.
- Target verse arrival uses a single gentle `1.8s` sage wash fade (`rgba(61, 97, 71, 0.16)` → `transparent`).
- Strict adherence to `prefers-reduced-motion: reduce`. No bouncing, pulsing streaks, or confetti animations.

---

## Shapes

Corners follow a calm editorial geometry—soft enough to feel organic, structured enough to feel bookish:

- **Inline Verse Highlights (`4px` / `xs`)**: Gentle ink-stroke highlight edges wrapping text lines naturally.
- **Compact Buttons & Chapter Cells (`8px` / `sm`)**: Tactile chapter grid buttons (`36×36px` min, `40×40px` mobile) and secondary controls.
- **Journal Inputs & Callouts (`12px` / `md`)**: Chapter reflection sheet, devotional prayer boxes, and expandable historical context panels.
- **Editorial Cards & Popovers (`16px` / `lg`)**: Timeline period entries, search modal, reading settings popover.
- **Mobile Bottom Sheets (`20px` top corners / `sheet`)**: Rounded top drawer with a `36×4px` centered drag handle in `border-strong`.
- **Pills (`9999px` / `pill`)**: Mode switcher (`經文 / 領受`), icon buttons, scripture book chips, and highlight color swatches.

---

## Components

### Primary & Ghost Buttons
- **Primary Button**: `primary` fill (`#3D6147`), `on-primary` text (`#FDFBF7`), `pill` radius, `40px` height. Reserved for at most one clear action per view (e.g., `打開相關經文` in Devotional).
- **Ghost Icon Button**: `40×40px` circular hit target, `1.5px` stroke monochrome icons (`18px`), transparent rest state, `surface` hover fill.

### Mode Segment (`經文 / 領受`)
- Recessed `surface` pill track (`36px` height, `4px` padding) with an elevated `surface-elevated` active pill (`primary` label, hairline `border-subtle`). Only ever contains two items.

### Scripture Index Sidebar
- Vertical scrollable list organized into collapsible `舊約` / `新約` / `雅煞珥書` groups with a sticky book filter input at top.
- Active book expands an inline 5-column chapter grid (`36px+` square buttons); active chapter uses `primary` fill with `on-primary` numerals; previously read chapters show a quiet `read-marker` tint.
- Book-level `簡介` and `課程` links sit unobtrusively beneath the chapter grid in `12px` `text-secondary`.

### Verse Highlight & Note Picker
- Triggered only on verse tap/long-press (never cluttering resting text).
- Compact floating pill (`surface-elevated`) displaying 4 circular watercolor swatches (`重要`, `安慰`, `疑問`, `禱告`), a quiet `備註` toggle, `複製`, and `移除`.

### Manuscript Card (Timeline, Church History, Creeds, Devotional Sections)
- `surface-elevated` container with `1px border-subtle`, `16px` radius, `24px` padding (`20px` mobile).
- Top metadata row pairs a muted `overline` (`11px`, wide tracking) with a right-aligned tabular date range.
- Historical timelines anchor each card to a `1px` vertical spine with a refined `12px` muted period dot framed by a `canvas` ring.
- Related scripture links render as clickable `book-chip` pills (`primary-soft` fill, `primary` text) that jump directly into the Reader.

### Reflection Journal (`本章默想`)
- Looks like a sheet of quiet stationery rather than a form input: `surface-elevated` background, subtle bottom or dashed hairline border at rest, transitioning to `1px` `primary` focus border only while typing. Placeholder text is gentle and invitational (`讀完這一章，有什麼停留在心裡？`).

### Mobile Bottom Navigation & Bottom Sheets
- `bottom-nav` spans full width with `env(safe-area-inset-bottom)`, subtle blur over `canvas`, and two equal-width tabs (`經文`, `靈修`).
- Reading Settings (`字級`, `行距`, `節號顯示`, `淺色 / 深色`) opens as a clean bottom sheet on mobile and anchored popover on desktop—strictly limited to reading environment controls.

---

## Do's and Don'ts

### Do
- **Do** keep `經文` and `領受` as the only two top-level modes; route all secondary study modules (Timeline, Church History, Music History, Creeds, Lord's Prayer, Curriculum, Reading Review) cleanly through the quiet `更多` menu or contextual links.
- **Do** preserve generous margins (`660px`–`720px` reading measure) and line-height (`1.95`+) for Traditional Chinese serif scripture text.
- **Do** use identical semantic highlight tokens (`highlight-important`, `highlight-comfort`, `highlight-question`, `highlight-prayer`) across both Scripture Reader and Daily Devotional.
- **Do** verify every text/background pair meets WCAG AA (`≥ 4.5:1`), especially muted labels (`#6E675E` light / `#8E867B` dark) and dark mode surfaces.
- **Do** ensure every interactive control on mobile has a `≥ 40px` touch target and every scrollable page preserves safe-area bottom padding.
- **Do** write calm, invitational Traditional Chinese microcopy (`回到上次停留`, `本章默想`, `已記錄這次閱讀`, `閱讀回顧`).

### Don't
- **Don't** add gamification, streaks, achievement badges, progress bars, countdowns, or performance language (`達標`, `連勝`, `挑戰`, `任務`, `解鎖`, `勇士`).
- **Don't** place reflection textareas, highlight lists, devotional feeds, or stats inside the Sidebar—the Sidebar is strictly for scripture navigation.
- **Don't** display scripture-only controls (Search, Reading Settings, Immersive Mode) in the top toolbar while in Devotional mode.
- **Don't** use purple/neon gradients, decorative blurred blobs, high-saturation banners, heavy multi-layer drop shadows, or red warning badges (reserve `danger` strictly for destructive delete actions).
- **Don't** mix cold blue-gray dark surfaces (`#17191E`, `#2E3240`) with warm parchment styling—always use the warm obsidian dark tokens (`#161513`, `#1E1C19`, `#26231F`).
- **Don't** interrupt chapter-end reflection with completion modals, celebratory banners, or popups before the reader finishes their quiet note.

---

## Stitch Screen Prompts

Use these prompts in Google Stitch (with this `DESIGN.md` attached as the design system) to generate a cohesive set of screens before compiling components back into React + Tailwind:

1. **Desktop Scripture Reading & Chapter-End Reflection**
   > Design the desktop main reading view for "你的人生 Bible Reader" following `DESIGN.md`. Left 272px warm linen sidebar (`#EFECE4`) showing Traditional Chinese Bible book navigation (舊約 / 新約) with 詩篇 expanded into a clean 5-column chapter grid (chapter 23 active in quiet sage `#3D6147`, subtle warm stone read markers). Minimal 56px top toolbar with centered `經文 / 領受` segmented pill and monochrome ghost icons (Search, Reading Settings, Immersive Mode, More). Center reading column (680px wide) on warm parchment (`#F7F4EE`) displaying 「詩篇 第23篇」 in `Noto Serif TC` with generous 1.95 line-height, subtle tabular verse numbers, one verse softly highlighted in warm ochre wash (`#F3E5C3`) with a compact floating highlight pill, and a calm chapter-end section below a hairline divider containing 「本章默想」 paper journal area and quiet Previous/Next chapter links.

2. **Desktop & Mobile Daily Devotional (`領受`)**
   > Design the Daily Devotional (`領受`) screen following `DESIGN.md` in warm parchment light mode and candlelit obsidian dark mode. Top bar shows only mode switch (`經文 / 領受`) and More menu (no scripture-only icons). Centered 720px editorial layout featuring a refined date navigator (前一天 / 12月1日 / 後一天), today's title in `Noto Serif TC`, featured scripture quote block with a delicate sage left rule and primary pill CTA 「打開相關經文」, structured meditation prose, reflective questions, a serene prayer box on `surface-elevated` (`#FDFBF7`), and understated hymn / further reading links at the bottom.

3. **Biblical Timeline & Historical Study (`聖經時間軸`)**
   > Design the Biblical Timeline overview and period deep-dive page following `DESIGN.md`. Clean back header with `聖經視覺導覽` overline and `聖經時間軸` serif title. Vertical 1px warm hairline spine connecting refined manuscript cards (`#FDFBF7` on `#F7F4EE`, 1px `#E2DCD2` border, 16px radius) with muted earthy period dots, tabular date ranges, key historical events, clickable sage-tinted scripture book chips (`創世記`, `出埃及記`), collapsible world-history comparison block, and a quiet 「深入理解這個時代 →」 link.

4. **Mobile Reading View & Reading Settings Bottom Sheet**
   > Design the 390px mobile scripture reading screen and an open Reading Settings bottom sheet following `DESIGN.md`. Minimal 52px top bar (Sidebar trigger, 「詩篇 23」, More menu), comfortable Traditional Chinese serif verses on `#F7F4EE`, fixed 56px bottom navigation (`經文` / `靈修`) with safe-area padding and top sage active indicator. Show the rounded-top (`20px`) bottom sheet containing only reading environment controls: Font Size (`標準 / 大 / 特大`), Line Spacing (`舒適 / 寬鬆`), Verse Numbers (`顯示 / 淡化 / 隱藏`), and Theme (`暖紙淺色 / 燭光深色`).
