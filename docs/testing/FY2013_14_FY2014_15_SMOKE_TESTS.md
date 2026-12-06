# Two-year local smoke test

After setup, seeding a **disposable** database and `npm run load:geojson` (county boundaries; the seed removes them), start the backend and frontend and test:

1. `GET http://localhost:5000/health` returns healthy.
2. `GET http://localhost:5000/api/fiscal-years` lists FY 2013/14 and FY 2014/15; FY 2014/15 is current.
3. `GET http://localhost:5000/api/budget/2013%2F14` and `GET http://localhost:5000/api/budget/2014%2F15` each return a national budget record with `measurement_basis` and `notes`.
4. `GET http://localhost:5000/api/macro/2013%2F14` and `GET http://localhost:5000/api/macro/2014%2F15` return dated macro observations and their source notes.
5. `GET http://localhost:5000/api/finance-archive/2013%2F14/overview` reports 114 datasets; FY 2014/15 reports 27.
6. `GET http://localhost:5000/api/finance-archive/2013%2F14/datasets` and the equivalent FY 2014/15 route return the year-specific source catalogues.
7. `GET http://localhost:5000/api/county-agriculture/crops/national?crop=maize` returns calendar-year totals for 2013, 2014 and 2015.
8. `GET http://localhost:5000/api/county-agriculture/crops/map?crop=maize&year=2014` returns 47 county rows; repeat for 2015.
9. `GET http://localhost:5000/api/county-budget-performance/map?fiscal_year=2013%2F14` and FY 2014/15 return county metrics. The labels/legend clarify that the two years use different denominators.

In the frontend, switch the FY selector between 2013/14 and 2014/15 and inspect National Budget, Economy, Counties, Agriculture, Mining & Energy, and Finance Archive. Empty sections indicate that a matching observation is not included; they should not show invented zero values.

Expected seed verification totals: 141 datasets, 78,291 archive rows, 41 source records, 47 counties, 3 arms, 2 fiscal years, 2 national-budget records, 12 macro summary records, 141 county population rows, 141 county maize rows, and 94 county finance snapshots. `promoted_datasets` must remain zero.
