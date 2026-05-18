export interface UserLocation {
  lng: number
  lat: number
}

export interface TrailGeometry {
  type: 'Point' | 'LineString' | 'MultiLineString' | 'Polygon' | 'MultiPolygon'
  coordinates: number[] | number[][] | number[][][]
}

export interface Trail {
  id: number
  name: string
  length?: number
  elevation?: number
  trailType?: string
  surface?: string
  condition?: string
  geometry: TrailGeometry | string
} 