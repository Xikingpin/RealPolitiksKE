# Design System

Source of truth: `frontend/src/styles/geopolitik.scss` (read only, not modified).

## Color tokens

| Token | Hex | Brief says | Decision |
|---|---|---|---|
| `$bg` | `#0A1128` | `#0A1128` | Match — keep |
| `$slate` | `#1C2541` | `#1C2541` | Match — keep |
| `$border` | `#263553` | `#2A3B4C` | Close, not identical. **Keep `#263553`** — already tuned against `$bg`/`$panel` throughout; swapping for a barely-perceptible difference isn't worth re-checking contrast everywhere this pass. |
| `$cyan` (accent) | `#00D4FF` | `#00D4FF` | Match |
| `$green` (positive) | `#4EF0C8` | `#4EF0C8` | Match |
| `$red` (negative) | `#FF4D4D` | `#FF4D4D` | Match |
| `$gold` (secondary) | `#FFD166` | `#FFD166` | Match |
| `$panel` | `#111B33` | *(unspecified)* | Keep |
| `$panel2` | `#0D162B` | *(unspecified)* | Keep |
| `$muted` | `#71819B` | *(unspecified)* | Keep |
| `$text` | `#DCE7F2` | *(unspecified)* | Keep |

**New tokens this package introduces** (for the Integrity system and wider nav):

| Token | Hex | Use |
|---|---|---|
| `$amber` | `#FF9F6B` | Mid-severity anomaly flags, "estimated data" badges — distinct from `$gold`, already used for headline numbers |
| Critical flag | `$red` (reuse) | High-severity anomaly flags |
| OK flag | `$green` (reuse) | Zero-flags state |

No new hue added. The Integrity severity ladder is Green → Amber → Red using tokens
already present or one hue away.

## Typography

- **UI text**: Inter (already loaded). **Quantitative values**: Roboto Mono (already
  loaded, already applied via `.mono` and per-component rules) — correct per the brief,
  apply consistently to *new* screens.
- **Known violation to fix**: many current values sit at `.4rem`–`.5rem` (≈6.4–8px). The
  brief's "no microscopic numbers for important values" rule is violated by any headline
  KPI or chart-axis label under ~11px.

| Role | Current | Corrected minimum |
|---|---|---|
| Headline KPI value | `1.05–1.65rem` | Keep — compliant |
| Secondary metric value | `.6–.7rem` (~9.6–11px) | `.75rem` (12px) minimum |
| Chart axis/legend text | `.4rem` (~6.4px) | `.65rem` (10.4px) minimum |
| Table body text | `.55rem` (~8.8px) | `.7rem` (11.2px) minimum |
| Eyebrow/section labels | `.44–.46rem` | Keep — legible at this size due to letter-spacing |

## Spacing scale

No formal scale exists today (hand-picked `7px`/`9px`/`13px`/`14px`...). Introduced for
anything *new*, without retrofitting existing components:

```
--space-1: 4px   --space-2: 8px   --space-3: 12px  --space-4: 16px
--space-5: 20px  --space-6: 24px  --space-7: 32px  --space-8: 48px
```

## Elevation / glass-panel recipe

Every floating surface (`.command-header`, `.nav-rail`, `.command-dock`, `.timeline-bar`)
already shares one recipe — name it `.glass-panel` and reuse rather than re-invent:

```css
background: rgba(9, 16, 36, 0.9);
border: 1px solid $border;
border-radius: 12px;
backdrop-filter: blur(16px);
box-shadow: 0 12px 35px rgba(0, 0, 0, 0.28);
```

## Severity / status color usage (new)

| State | Color | Example |
|---|---|---|
| Good / on-track / verified | `$green` | Execution ≥ 90%, zero anomaly flags |
| Caution | `$amber` | Execution 70–89%, one low-severity flag |
| Problem | `$red` | Execution < 70%, high-severity flag, stalled project |
| Estimated / not source data | `$muted` text + hatched fill | Any filler/continuity value |
| Neutral informational | `$cyan` | Selection state, active tab, primary actions |

## Iconography

Material Design Icons, already the standard, already fixed from raw-text rendering.
Continue this — no new icon library needed.
