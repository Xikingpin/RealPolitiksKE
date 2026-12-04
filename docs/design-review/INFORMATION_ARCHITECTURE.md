# Information Architecture

## Current navigation (as shipped, `constants/navigation.js`)

```
Overview · Economy · National Budget · Government · Parliament ·
Counties · Defense · Projects · Gazette
```

Plus a permanent right-hand Treasury Gazette feed baked into the Overview dock, and a
bottom-fixed chronology scrubber present on every screen.

## Target navigation

```
Overview · Economy · National Budget · Government · Parliament ·
Counties · Agriculture · Mining & Energy · National Projects · Gazette
```

**Defense is removed entirely** — not renamed, not hidden. Its component tree
(`DefenseTab.vue`, defense routes/controller) is left in place (not touched per the
"do not modify backend/" rule), simply unlinked from the nav.

**Both Agriculture and Mining & Energy are added.** Agriculture has substantially more
real, already-loaded data (10 crops × 5 years × 47 counties, 3 livestock groups) than
Mining & Energy — ships data-complete. Mining & Energy ships with the same visual system,
explicit clearly-labeled placeholder content until a real source is identified.

## Fiscal-year control: two controls become one

**Removed:** the permanent bottom chronology bar. **Removed:** the right-side Treasury
Gazette sidebar as permanent screen real estate — its content becomes the Gazette tab's
actual content.

**Replacing both:** a single header-anchored fiscal-year selector, where "FISCAL YEAR
2026/27" already sits as a static label. Click it, opens a compact popover:

```
┌─────────────────────────────────┐
│  ‹  FY 2024/25  ›          [search]
│ ───────────────────────────────  │
│  2013/14  2014/15  2015/16  2016/17
│  2017/18  2018/19  2019/20  2020/21
│  2021/22  2022/23  2023/24  2024/25 ← current
│  2025/26  2026/27
└─────────────────────────────────┘
```

- Prev/next arrows mirror the existing `[`/`]` keyboard shortcuts already wired in
  `App.vue` — this control becomes the visible affordance for a shortcut that currently
  has no on-screen discoverability.
- Grid layout, all 14 years fit without scrolling — "searchable" means type-to-jump.
- Closes on selection/`Escape`/outside click, same contract as `CommandPalette.vue`.

This is why `sidebar__FY.mp4`'s partially-built header bar matters — evidence this
direction was already underway; this package finishes and reconciles it.

## Screen inventory and what changes

| Screen | Status today | What changes |
|---|---|---|
| Overview | Strong shell, weak map legibility, Integrity buried | Tile-label suppression; Integrity promoted, not scroll-buried |
| Counties | Flat 47-row list is the whole experience | Full three-pane rebuild: search/filter list — map — dossier |
| Economy | Chart titles, empty chart bodies | Every chart gets a real render path + explicit states; never a bare title |
| National Budget | Same blank-chart issue | Same fix; "Selected Year Measures" promoted above the fold |
| Government | 3-item flat list with placeholder-style secondary text | Institutional cards + fiscal footprint + money-flow diagram |
| Parliament | Dense micro-table | Split view: timeline/metrics left, searchable table right |
| Gazette | Two good records, no controls | Search + category chips + FY filter + timeline |
| Agriculture (new) | N/A | Real data day one |
| Mining & Energy (new) | N/A | Same visual system, explicit placeholder banner |
| National Projects | Honest empty state, zero functionality | Portfolio table + status badges + map, real NGBIRR rows |

## What does NOT change

The map-as-background shell, nav rail, glass-panel dock, domain-switcher concept
(Fiscal vs. Enrichment map layers) — already correct per the brief and the
`county_sample` benchmark. Pinia store boundaries. The backend API surface — every
prototype consumes endpoints that already exist.
