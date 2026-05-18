# Trail Finder

Interactive map of Washington State trails. Trails are color-coded by length and support click-to-highlight with popup details.

## Architecture

- **Next.js 15** (App Router, Turbopack in dev)
- **Mapbox GL JS** for map rendering with 3D terrain
- **rbush** R-tree for in-memory spatial indexing (no database)
- Trail data is preprocessed from a GeoJSON source file into a compact JSON index at build time

## Prerequisites

- Node.js 22+
- A Mapbox access token
- `data/wa_trails.geojson` — Washington State trail data (not committed; see Data section below)

## Setup

```bash
npm install
```

Create a `.env.local` file:

```
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.your_token_here
NEXT_PUBLIC_FIREBASE_API_KEY=AIza_your_token_here
```

## Running locally

```bash
./dev.sh
```

This preprocesses trail data (if not already done) then starts the Next.js dev server at http://localhost:3000.

To force reprocessing:

```bash
npm run preprocess-trails
npm run dev
```

## Trail data

Place your source GeoJSON at `data/wa_trails.geojson`. The preprocessing script reads this file and outputs `data/processed_trails.json`, which is what the app serves at runtime.

To regenerate the processed data after updating the source:

```bash
node scripts/preprocess-trails.js
```

The script:
- Groups all trail segments by name, merging segments with the same name into a single `MultiLineString`
- Applies a small `NAME_VARIANTS` map for trails that appear under different names in the source data (e.g. "Pacific Crest Trail" variants → "Pacific Crest National Scenic Trail")
- Computes a bounding box per trail for spatial indexing

Current output: ~6,200 distinct trails from ~22,000 source features.

## Deploying to GCP

Requires the `gcloud` CLI authenticated to the `henry-personal-projects` project.

Create a `.env.prod.local` file with production environment variables:

```
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.your_production_token_here
NEXT_PUBLIC_FIREBASE_API_KEY=AIza_your_production_token_here
```

Then deploy:

```bash
./deploy.sh
```

This copies `.env.prod.local` → `.env` (so `NEXT_PUBLIC_*` vars are embedded at build time), then deploys to Cloud Run via `gcloud run deploy`. Cloud Build runs `npm run build` inside the container, which preprocesses trails and runs `next build`, baking the processed trail data into the image.

Service: `trail-finder`, region: `us-central1`, project: `henry-personal-projects`.
