# Reference Analysis

Method: `ffprobe` for duration/resolution/fps, `ffmpeg -vf fps=1` for one frame per
second, then a 4-column contact-sheet montage per video for fast scanning. Contact
sheets are in `contact-sheets/`.

All 11 videos are 1376×776 screen recordings, 8–19 seconds each, 60fps (one at 120fps).
That signature, combined with the UI itself, confirms these are **screen recordings of
the actual running application** (the map-centric redesign + enrichment-data work
already in the codebase) — not an external reference product. `county_sample.mp4` is
explicitly the usability standard; the others are named after the nav tab they
demonstrate, plus `sidebar__FY.mp4` for the fiscal-year control specifically.

## Cross-cutting observations (apply to every screen)

1. **The shell is already strong.** Header KPI strip, collapsible icon nav rail,
   floating map-backdrop, glass-panel dock, bottom chronology scrubber — consistent
   across all 11 recordings and worth *keeping*. The brief's complaints are about what's
   *inside* the dock on the weaker tabs, not the shell.
2. **The map carries too much default chrome.** OpenStreetMap's standard tile labels
   (city/country/road names) render at full density under the choropleth, competing with
   county fills and floating panels — visible in `Overview_contact.jpg` and
   `sidebar__FY_contact.jpg` especially. The clearest concrete "no overlapping text"
   violation in the whole review.
3. **Blank-chart-under-a-label is the single most common failure.** `Economy_contact.jpg`:
   "Real GDP Growth" / "Inflation" / "Nominal GDP" / "Population Trend" all show as bare
   section headers with empty space beneath in most frames. `National_Budget_contact.jpg`
   shows the same pattern under "Revenue vs Expenditure" and "Recurrent vs Development."
4. **List-only screens read as unfinished even when the data is real.** Government
   (`GovernMent_contact.jpg`) and Parliament (`Parliament_contact.jpg`) are flat vertical
   lists with placeholder-looking secondary text. (CORRECTION: an earlier draft of this
   document called "FY 202405" a rendering bug. The source renders `FY {{ currentYear }}` =
   "FY 2024/25"; the missing slash was a low-resolution video-frame artifact, not a defect.) County_Governments
   (`County_Governments_contact.jpg`) is the same pattern at 47-row scale — exactly the
   brief's "tiny dense list as the primary experience" complaint.
5. **Empty states are honest, which is good — but static.** `National_Projects_contact.jpg`
   shows a real, well-written empty-state message ("Data model pending project records").
   The gap isn't honesty, it's that these screens don't yet *do* anything — no search, no
   filter, no visual hierarchy beyond a title.
6. **Two competing fiscal-year controls coexist right now.** The bottom chronology
   scrubber (present on every screen) is fully functional. `sidebar__FY.mp4` frame 19
   additionally shows a top-header bar mid-expansion with a value-transition effect on
   the KPI numbers beneath it — evidence a header-based control was already being
   explored, just not finished or reconciled with the existing one.

## The Fiscal Integrity system deserves special note

Frames on `Overview_contact.jpg` show a card sequence not mentioned anywhere in the
brief: "Approved (equitable share)", "Revised budget", "Disbursed to counties",
"Physically verified output — *awaiting verification layer*" as four stacked comparison
bars, followed by a "FISCAL INTEGRITY RADAR / Anomaly feed" panel ("KES 0 flagged at
risk", "No anomalies detected against loaded data"). Cross-referencing this against the
actual uploaded source confirms `frontend/src/utils/flags.js`, `AnomalyFeed.vue`,
`components/dossier/DossierIntegrity.vue`, and `NationalReconciliation.vue` implement a
**real, statistically-grounded anomaly-detection engine**: z-score outlier detection on
county absorption rates against the national median, a disbursement-lag rule, and two
CGBIRR-backed rules (payroll-share skew, development-budget collapse). It computes actual
flags from actual loaded data — not a mockup. Treated as a first-class citizen throughout
this package.

## Per-screen frame notes

| Video | Key finding |
|---|---|
| `Overview.mp4` | Strong bones, weak map legibility, genuine integrity system under-surfaced |
| `Economy.mp4` | Four chart slots, mostly empty across sampled frames |
| `National_Budget.mp4` | Same blank-chart pattern; real sub-panels ("Selected Year Measures") under-surfaced |
| `Government.mp4` | Three-item flat list with placeholder-style secondary text (the apparent `FY 202405` typo was a video-resolution artifact, not a bug) |
| `Parliament.mp4` | Dense unreadable micro-table |
| `County_Governments.mp4` | 47-row scrolling list is the *entire* experience — no map, confirms the brief's core complaint |
| `county_sample.mp4` | The benchmark: map-first, tabbed dossier (Overview/Integrity/Economy/Health/Agriculture/Budget), honest "hatched = estimated" legend, Fiscal/Enrichment layer grouping |
| `Gazette.mp4` | Two real, well-written record summaries; no search/filter/timeline |
| `National_Projects.mp4` | Honest empty state, zero functional surface area yet |
| `Defence.mp4` | Functional (Personnel/O&M/Development, active-duty count) — retired per the brief, nothing to fix, just relocate the pattern conceptually |
| `sidebar__FY.mp4` | Two fiscal-year controls coexisting; header-bar concept real but unfinished |

## Reproducing this analysis

```bash
ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 <video>.mp4
ffmpeg -y -i <video>.mp4 -vf "fps=1" -q:v 3 frame_%02d.jpg
ffmpeg -y -i <video>.mp4 -vf "fps=1,scale=344:194,tile=4xN" -frames:v 1 -q:v 3 contact_sheet.jpg
```
