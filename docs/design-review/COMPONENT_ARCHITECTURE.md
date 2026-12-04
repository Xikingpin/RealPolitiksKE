# Component Architecture

Every component below either has a direct existing implementation (**exists**) worth
generalizing, a close cousin (**extend**), or is genuinely new (**new**).

## KPI / metric tile — extend

`.metric-card` (OverviewTab) and `.dossier-metrics div` (CountyDossier tabs) are two
recipes for the same concept. Unify:

```
MetricTile: eyebrow, value (mono), delta?, badge?, sparkline?
States: default, loading (skeleton bar), estimated (muted + amber badge), error (—)
```

## Chart container — new (highest priority)

Directly fixes the #1 finding from `reference-analysis/`:

```
ChartContainer
├─ header (title, eyebrow, optional legend/year-range control)
├─ body — exactly one of: Chart | ChartSkeleton | ChartEmpty (with a reason) | ChartError (with retry)
└─ footer? (source citation)
```

Rule enforced: a chart container is never rendered with a title and no body-state.

## Table / data grid — extend

`.dossier-bar-row` generalizes into a horizontal-bar table row; `.command-table`
generalizes into a standard data table. Both get: sortable headers, sticky header on
scroll, row-hover + row-click → detail, minimum 11.2px body text.

## Badge — extend

`.gauge-nodata`, dossier "est." markers, and the map legend's "hatched = estimated" note
are the same concept expressed three ways. One `Badge` component, three variants:
`estimated`, `severity` (level=high/medium/low), `fiscal-year`.

## Filter bar — new

Needed by Counties, Parliament, Gazette, Projects: search input (debounced,
icon-prefixed, same visual as `CommandPalette`), filter chip groups, result count.

## Tab bar — exists, generalize

`CountyDossier.vue`'s tab bar is already right. Extract as standalone `TabBar` so
Parliament and Government can reuse it instead of hand-rolling their own.

## Drawer / bottom sheet — new (mobile-critical)

Needed anywhere a desktop three-pane layout collapses to mobile (Counties most
critically). Slides from bottom, drag handle, backdrop dim, `Escape`/swipe-down to
dismiss.

## Map panel (HUD) — exists, extend

`MapHud.vue`'s stack is correct and stays. Extension: a tile-label-suppression CSS layer
so county fills read clearly against the basemap.

## Empty / loading / error states — partially exists, formalize

Projects' current empty state is the right *tone*. Formalize into three states every
data-bearing component must implement — loading (skeleton matching eventual geometry),
empty (a specific reason, never bare "No data"), error (what failed + retry).

## Comparison panel — new

Needed by Government, National Budget, optionally Counties (future multi-county
compare — this component is designed so that slots in without rework later):

```
ComparisonPanel: items[] (2-4), metrics[] (shared set), side-by-side → stacked on mobile
```
