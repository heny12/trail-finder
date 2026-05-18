#!/usr/bin/env node

import { promises as fs } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Only needed for trails where *different* source names should be treated as the same trail.
// Segments with identical names are merged automatically — no entry needed here for those.
const NAME_VARIANTS = {
  'Burke-Gilman Trail': [
    'Burke-Gilman Trail connector',
    'Burke-Gilman Trail - Seattle',
    'Burke-Gilman Trail Site Trails',
  ],
  'Pacific Crest National Scenic Trail': [
    'Pacific Crest Trail - 2000',
    'Pacific Crest Trail',
    'Pacific Crest Bypass',
  ],
}

// Build a reverse lookup: variant name (lowercase) → canonical name
const variantToCanonical = new Map()
for (const [canonical, variants] of Object.entries(NAME_VARIANTS)) {
  for (const v of variants) {
    variantToCanonical.set(v.toLowerCase(), canonical)
  }
}

function canonicalizeName(name) {
  return variantToCanonical.get(name.toLowerCase()) ?? name
}

function getBbox(geometry) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  const update = (coord) => {
    if (coord[0] < minX) minX = coord[0]
    if (coord[1] < minY) minY = coord[1]
    if (coord[0] > maxX) maxX = coord[0]
    if (coord[1] > maxY) maxY = coord[1]
  }
  if (geometry.type === 'LineString') {
    geometry.coordinates.forEach(update)
  } else if (geometry.type === 'MultiLineString') {
    geometry.coordinates.forEach(line => line.forEach(update))
  }
  return { minX, minY, maxX, maxY }
}

async function main() {
  const geojsonPath = path.join(__dirname, '../data/wa_trails.geojson')
  const outputPath = path.join(__dirname, '../data/processed_trails.json')

  console.log('Reading GeoJSON...')
  const geojsonData = JSON.parse(await fs.readFile(geojsonPath, 'utf-8'))
  console.log(`Loaded ${geojsonData.features.length} features`)

  // Group features by canonical name
  const groups = new Map() // canonicalName → [{ properties, geometry }]

  for (const feature of geojsonData.features) {
    const props = feature.properties
    if (!props) continue
    const rawName = (props.trail_name || props.trail_alternate_name || '').trim()
    if (!rawName) continue

    // Filter out purely numeric names (e.g. "180", "15")
    // These are usually internal segment IDs rather than real trail names.
    if (/^\d+(\.\d+)?$/.test(rawName)) continue
    const geometry = feature.geometry
    if (!geometry?.type || !geometry?.coordinates) continue

    const name = canonicalizeName(rawName)
    if (!groups.has(name)) groups.set(name, [])
    groups.get(name).push({ properties: props, geometry })
  }

  console.log(`Found ${groups.size} distinct trails`)

  const trails = []
  let id = 1

  for (const [name, features] of groups) {
    if (features.length === 1) {
      const { properties: props, geometry } = features[0]
      const bbox = getBbox(geometry)
      if (!isFinite(bbox.minX)) continue

      trails.push({
        id: id++,
        name,
        length: parseFloat(props.segment_length_mi) || null,
        surface: props.trail_surface || null,
        trailType: props.trail_type || null,
        condition: props.trail_condition || null,
        geometry,
        ...bbox,
      })
    } else {
      // Flatten all segments into a single MultiLineString
      const lines = []
      for (const { geometry } of features) {
        if (geometry.type === 'LineString') {
          lines.push(geometry.coordinates)
        } else if (geometry.type === 'MultiLineString') {
          lines.push(...geometry.coordinates)
        }
      }

      const combinedGeometry = { type: 'MultiLineString', coordinates: lines }
      const totalLength = features.reduce(
        (sum, { properties: p }) => sum + (parseFloat(p.segment_length_mi) || 0),
        0
      )
      const baseProps = features[0].properties
      const bbox = getBbox(combinedGeometry)
      if (!isFinite(bbox.minX)) continue

      trails.push({
        id: id++,
        name,
        length: totalLength || null,
        surface: baseProps.trail_surface || null,
        trailType: baseProps.trail_type || null,
        condition: baseProps.trail_condition || null,
        geometry: combinedGeometry,
        ...bbox,
      })
    }
  }

  console.log(`Writing ${trails.length} processed trails...`)
  await fs.writeFile(outputPath, JSON.stringify(trails))
  console.log(`Done. Output: ${outputPath}`)
}

main().catch(err => { console.error(err); process.exit(1) })
