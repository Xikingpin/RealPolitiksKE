# Data Sources

## Kenya county boundaries

RealPoliticsKE uses the public `Mondieki/kenya-counties-subcounties` repository as the
input source for county boundary geometry.

Source directory:
https://github.com/Mondieki/kenya-counties-subcounties/tree/master/coordinates

The source repository describes `coordinates/{county}.json` as containing county center
coordinates and multipolygon coordinates using WGS84. RealPoliticsKE downloads those
records into `etl/data/reference/counties/`, then `backend/scripts/load_geojson.js` loads
the MultiPolygon geometry into PostgreSQL/PostGIS as SRID 4326.

Do not edit downloaded reference files manually. Re-run the ETL download when refreshing
the source dataset.

## Provenance

The source repository is public and states that it is licensed under MIT.
