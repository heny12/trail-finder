import RBush from 'rbush'
import path from 'path'
import { readFileSync } from 'fs'

interface Geometry {
  type: 'LineString' | 'MultiLineString'
  coordinates: number[][] | number[][][]
}

export interface TrailRecord {
  id: number
  name: string
  length: number | null
  surface: string | null
  trailType: string | null
  condition: string | null
  geometry: Geometry
  minX: number
  minY: number
  maxX: number
  maxY: number
}

declare global {
  // eslint-disable-next-line no-var
  var __trailIndex: RBush<TrailRecord> | undefined
}

function buildIndex(): RBush<TrailRecord> {
  const filePath = path.join(process.cwd(), 'data', 'processed_trails.json')
  const trails: TrailRecord[] = JSON.parse(readFileSync(filePath, 'utf-8'))
  const tree = new RBush<TrailRecord>()
  tree.load(trails)
  console.log(`Trail index loaded: ${trails.length} trails`)
  return tree
}

function getIndex(): RBush<TrailRecord> {
  if (!global.__trailIndex) {
    global.__trailIndex = buildIndex()
  }
  return global.__trailIndex
}

// Standalone names that appear hundreds of times with no identifying info
const GENERIC_NAMES = new Set([
  'trail', 'trails', 'path', 'paths', 'track', 'tracks',
  'footpath', 'footway', 'walkway', 'sidewalk',
  'way', 'road', 'street', 'lane', 'avenue', 'drive',
  'connector', 'spur', 'loop', 'route',
  'skyline', 'ridge', 'main', 'upper', 'lower',
  'north', 'south', 'east', 'west',
  'unknown', 'unnamed', 'no name',
])

function isGenericName(name: string): boolean {
  return GENERIC_NAMES.has(name.trim().toLowerCase())
}

export function searchByBbox(
  minLng: number,
  minLat: number,
  maxLng: number,
  maxLat: number
): Omit<TrailRecord, 'minX' | 'minY' | 'maxX' | 'maxY'>[] {
  const results = getIndex().search({ minX: minLng, minY: minLat, maxX: maxLng, maxY: maxLat })
  return results
    .filter(trail => !isGenericName(trail.name))
    .map(({ minX: _x1, minY: _y1, maxX: _x2, maxY: _y2, ...trail }) => trail) // eslint-disable-line @typescript-eslint/no-unused-vars
}
