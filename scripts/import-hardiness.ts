// Download OPHZ state GeoJSON and load it into public.hardiness_zones.
// Requires DATABASE_URL (Supabase direct or pooler Postgres URL). The files
// stay on GitHub; this script does not write them into the repo.
//
//   DATABASE_URL='postgresql://...' npm run zones

import { readFileSync } from "node:fs";
import pg from "pg";

const STATES = [
  "AL", "AR", "AZ", "CA", "CO", "CT", "DC", "DE", "FL", "GA", "IA", "ID", "IL", "IN", "KS", "KY",
  "LA", "MA", "MD", "ME", "MI", "MN", "MO", "MS", "MT", "NC", "ND", "NE", "NH", "NJ", "NM", "NV",
  "NY", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VA", "VT", "WA", "WI", "WV", "WY",
];

const RAW = "https://raw.githubusercontent.com/kgjenkins/ophz/master/geojson";

type Feature = {
  properties?: { ZONE?: string; zone?: string; STUSPS?: string; TEMP?: number; temp?: number };
  geometry?: { type?: string };
};

const databaseUrl = process.env.DATABASE_URL?.trim();
if (!databaseUrl) {
  console.error("Set DATABASE_URL to the Supabase Postgres URL, then run npm run zones.");
  process.exit(1);
}

const client = new pg.Client({
  connectionString: databaseUrl,
  ssl: databaseUrl.includes("supabase") ? { rejectUnauthorized: false } : undefined,
});

function sqlStatements(source: string) {
  const statements: string[] = [];
  let current = "";
  let dollar: string | null = null;
  for (let i = 0; i < source.length; i += 1) {
    if (!dollar && source.startsWith("--", i)) {
      const end = source.indexOf("\n", i);
      i = end === -1 ? source.length : end;
      continue;
    }
    if (source[i] === "$") {
      const tag = source.slice(i).match(/^\$[A-Za-z0-9_]*\$/)?.[0];
      if (tag) {
        dollar = dollar === tag ? null : dollar ?? tag;
        current += tag;
        i += tag.length - 1;
        continue;
      }
    }
    if (!dollar && source[i] === ";") {
      if (current.trim()) statements.push(current.trim());
      current = "";
      continue;
    }
    current += source[i];
  }
  if (current.trim()) statements.push(current.trim());
  return statements;
}

await client.connect();
const migration = readFileSync(new URL("../supabase/migrations/20261114130000_hardiness_zones.sql", import.meta.url), "utf8");
for (const statement of sqlStatements(migration)) await client.query(statement);
await client.query("truncate public.hardiness_zones restart identity");

const insert = `
  insert into public.hardiness_zones (state, zone, temp_f, geom)
  select $1, $2, $3, ST_Multi(ST_CollectionExtract(ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON($4), 4326)), 3))
  where not ST_IsEmpty(ST_CollectionExtract(ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON($4), 4326)), 3))
`;

let loaded = 0;
let skipped = 0;
for (const state of STATES) {
  const response = await fetch(`${RAW}/ophz_${state}.geojson`, { headers: { "User-Agent": "cropplot" } });
  if (!response.ok) throw new Error(`${state} download failed: ${response.status}`);
  const collection = (await response.json()) as { features?: Feature[] };
  await client.query("begin");
  for (const feature of collection.features ?? []) {
    const zone = feature.properties?.ZONE ?? feature.properties?.zone;
    if (!zone || !/^[0-9]{1,2}[ab]$/.test(zone) || !feature.geometry) {
      skipped += 1;
      continue;
    }
    const temp = feature.properties?.TEMP ?? feature.properties?.temp;
    await client.query(insert, [
      feature.properties?.STUSPS ?? state,
      zone,
      typeof temp === "number" ? Math.round(temp) : null,
      JSON.stringify(feature.geometry),
    ]);
    loaded += 1;
  }
  await client.query("commit");
  console.log(`${state} ${loaded} polygons so far`);
}

await client.query("analyze public.hardiness_zones");
const checks = await client.query(
  `select label, public.hardiness_zone(lat, lng) as zone
   from (values
     ('Providence, RI', 41.8240::float8, -71.4128::float8),
     ('Miami, FL', 25.7617::float8, -80.1918::float8),
     ('Seattle, WA', 47.6062::float8, -122.3321::float8),
     ('Auckland, NZ', -36.8485::float8, 174.7633::float8)
   ) as sample(label, lat, lng)`,
);
console.log(`loaded ${loaded}, skipped ${skipped}`);
for (const row of checks.rows) console.log(`${row.label}: ${row.zone ?? "outside the map"}`);
await client.end();
