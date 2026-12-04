# Kenya county boundary source

The county geometry loader uses the `coordinates/*.json` dataset from:

https://github.com/Mondieki/kenya-counties-subcounties/tree/master/coordinates

The repository documents these files as containing county centre coordinates and
multipolygon coordinates in WGS84. The project uses those multipolygons as the
input for PostGIS `geometry(MULTIPOLYGON, 4326)` values.

Run `npm run download:county-boundaries` from `etl/` to download the source files
into `etl/data/reference/counties/`.

Then run `npm run load:geojson` from `backend/` to populate `counties.boundary`.

Keep these files in `data/reference`, not in the frontend bundle, because the
canonical geometry is stored in PostGIS and exposed by the backend API.
