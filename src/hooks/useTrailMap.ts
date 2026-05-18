'use client'

import { useEffect, useRef, useCallback, useState } from 'react'
import type { Map as MapboxMap, LngLatBounds, GeoJSONSource, LngLatLike } from 'mapbox-gl'
import { Trail, UserLocation, TrailGeometry } from '@/types/trail'
import { FilterState } from '@/components/FilterPanel'

export function useTrailMap(
  userLocation: UserLocation | null,
  onLoadingChange: (loading: boolean) => void,
  filters: FilterState
) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<MapboxMap | null>(null)
  const reloadTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isReloadingRef = useRef(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapboxglRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markerRef = useRef<any>(null)
  const userLocationRef = useRef(userLocation)
  
  const [selectedTrail, setSelectedTrail] = useState<Trail | null>(null)
  const [trailCount, setTrailCount] = useState(0)
  const [rawTrails, setRawTrails] = useState<Trail[]>([])
  const [allVisibleTrails, setAllVisibleTrails] = useState<Trail[]>([])
  const [lengthRange, setLengthRange] = useState({ min: 0, max: 50 })
  const [is3D, setIs3D] = useState(true)
  const allVisibleTrailsRef = useRef<Trail[]>([])

  // Keep refs in sync with latest values
  useEffect(() => {
    allVisibleTrailsRef.current = allVisibleTrails
  }, [allVisibleTrails])

  useEffect(() => {
    userLocationRef.current = userLocation
  }, [userLocation])

  const getTrails = useCallback(async (bounds?: LngLatBounds): Promise<Trail[]> => {
    onLoadingChange(true)
    try {
      let url = '/api/trails'
      if (bounds) {
        const ne = bounds.getNorthEast()
        const sw = bounds.getSouthWest()
        const params = new URLSearchParams({
          minLng: sw.lng.toString(),
          minLat: sw.lat.toString(),
          maxLng: ne.lng.toString(),
          maxLat: ne.lat.toString()
        })
        url += `?${params.toString()}`
      }
      const response = await fetch(url)
      if (!response.ok) throw new Error('Failed to fetch trails')
      return await response.json()
    } catch (error) {
      console.error('Error fetching trails:', error)
      onLoadingChange(false)
      return []
    }
  }, [onLoadingChange])

  const reloadTrails = useCallback(async () => {
    if (!map.current || isReloadingRef.current) return

    isReloadingRef.current = true
    onLoadingChange(true)

    const currentBounds = map.current.getBounds() || undefined
    const trailsData = await getTrails(currentBounds)

    setRawTrails(trailsData)
    onLoadingChange(false)
    isReloadingRef.current = false
  }, [getTrails, onLoadingChange])

  // Reactive Filtering and Map Updates
  useEffect(() => {
    if (!map.current || !map.current.getSource('trails')) return

    const filteredTrails = rawTrails.filter(trail => {
      const len = trail.length || 0
      if (len < filters.minLength) return false
      // If max is 50, it means 50+, so don't filter out longer trails
      if (filters.maxLength < 50 && len > filters.maxLength) return false
      return true
    })

    setTrailCount(filteredTrails.length)
    setAllVisibleTrails(filteredTrails)

    const features = filteredTrails.map((trail: Trail) => {
      let geometry: TrailGeometry
      if (typeof trail.geometry === 'string') {
        try {
          geometry = JSON.parse(trail.geometry) as TrailGeometry
        } catch (e) {
          console.error('Error parsing geometry for trail:', trail.id, e)
          return null
        }
      } else {
        geometry = trail.geometry as TrailGeometry
      }
      if (!geometry || !geometry.coordinates) return null
      
      return {
        type: 'Feature' as const,
        properties: {
          id: trail.id,
          name: trail.name,
          length: trail.length || 0
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        geometry: geometry as any
      }
    }).filter(f => f !== null)

    const geojsonData = {
      type: 'FeatureCollection' as const,
      features
    }

    const source = map.current.getSource('trails') as GeoJSONSource
    source.setData(geojsonData)

    // Calculate min/max length for dynamic legend
    if (filteredTrails.length > 0) {
      let min = Infinity
      let max = -Infinity
      filteredTrails.forEach(t => {
        const len = t.length || 0
        if (len < min) min = len
        if (len > max) max = len
      })
      
      // Handle edge cases (e.g. all same length)
      if (min === max) {
        max = min + 0.1
      }
      if (min === Infinity) {
        min = 0
        max = 10
      }

      setLengthRange({ min, max })

      const mid = (min + max) / 2
      map.current.setPaintProperty('trails', 'line-color', [
        'interpolate', ['linear'], ['coalesce', ['get', 'length'], 0],
        min, '#4ade80',                  // Green
        min + (max - min) * 0.33, '#facc15', // Yellow
        min + (max - min) * 0.67, '#f97316', // Orange
        max, '#ef4444'                   // Red
      ])
    }

    // Preserve highlight if it exists
    if (selectedTrail) {
      map.current.setFilter('trails-highlight', ['==', ['get', 'id'], selectedTrail.id])
      map.current.setPaintProperty('trails-highlight', 'line-opacity', 1)
    } else {
      map.current.setPaintProperty('trails-highlight', 'line-opacity', 0)
    }
  }, [rawTrails, filters, selectedTrail])


  const debouncedReloadTrails = useCallback(() => {
    if (reloadTimeoutRef.current) clearTimeout(reloadTimeoutRef.current)
    reloadTimeoutRef.current = setTimeout(() => { reloadTrails() }, 1000)
  }, [reloadTrails])

  useEffect(() => {
    if (!mapContainer.current) return

    let cancelled = false

    import('mapbox-gl').then(({ default: mapboxgl }) => {
      if (cancelled || !mapContainer.current) return

      mapboxglRef.current = mapboxgl
      mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || ''

      const initialCenter: [number, number] = [-121.3150, 47.0676]
      const initialZoom = 7.59
      const waBounds: [number, number, number, number] = [-125.0, 44.5, -116.0, 50.0]

      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/hdchipman/cmbu698w1001601st0mn26tr0',
        center: initialCenter,
        zoom: initialZoom,
        pitch: 45,
        bearing: 0,
        minZoom: 6,
        maxBounds: waBounds,
        antialias: true,
        pitchWithRotate: true
      })

      map.current.on('load', async () => {
        try {
          if (!map.current) return

          setTrailCount(0)
          setAllVisibleTrails([])

          map.current.addSource('trails', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })

          map.current.addLayer({
            id: 'trails-click-target',
            type: 'line', source: 'trails',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: { 'line-color': 'transparent', 'line-width': 8 }
          })

          map.current.addLayer({
            id: 'trails-casing',
            type: 'line', source: 'trails',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: {
              'line-color': '#ffffff',
              'line-width': [
                'interpolate', ['linear'], ['zoom'],
                8, 2,
                12, 4.5,
                16, 9
              ],
              'line-opacity': 0.8,
              'line-blur': 0.5
            }
          })

          map.current.addLayer({
            id: 'trails',
            type: 'line', source: 'trails',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: {
              'line-color': [
                'interpolate', ['linear'], ['coalesce', ['get', 'length'], 0],
                1, '#4ade80', 17, '#facc15', 34, '#f97316', 50, '#ef4444'
              ],
              'line-width': [
                'interpolate', ['linear'], ['zoom'],
                8, 1,
                12, 2.5,
                16, 6
              ]
            }
          })

          map.current.addLayer({
            id: 'trails-highlight',
            type: 'line', source: 'trails',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: { 
              'line-color': '#ffff00', 
              'line-width': [
                'interpolate', ['linear'], ['zoom'],
                8, 3,
                12, 6,
                16, 12
              ], 
              'line-opacity': 0 
            }
          })

          map.current.on('mouseenter', 'trails-click-target', () => {
            if (map.current) map.current.getCanvas().style.cursor = 'pointer'
          })
          map.current.on('mouseleave', 'trails-click-target', () => {
            if (map.current) map.current.getCanvas().style.cursor = ''
          })

          map.current.on('click', 'trails-click-target', (e) => {
            if (!map.current) return
            const clickedFeatures = map.current.queryRenderedFeatures(e.point, { layers: ['trails-click-target'] })
            if (clickedFeatures.length > 0) {
              const properties = clickedFeatures[0].properties
              if (!properties || typeof properties.id !== 'number') return
              const trailId = Number(properties.id)
              const trail = allVisibleTrailsRef.current.find(t => t.id === trailId)
              if (trail) {
                setSelectedTrail(trail)
                map.current.setFilter('trails-highlight', ['==', ['get', 'id'], trailId])
                map.current.setPaintProperty('trails-highlight', 'line-opacity', 1)
              }
            }
          })

          map.current.on('click', (e) => {
            if (!map.current) return
            const clickedFeatures = map.current.queryRenderedFeatures(e.point, { layers: ['trails-click-target'] })
            if (clickedFeatures.length === 0) {
              map.current.setFilter('trails-highlight', null)
              map.current.setPaintProperty('trails-highlight', 'line-opacity', 0)
              setSelectedTrail(null)
            }
          })

          map.current.on('moveend', () => {
            if (!map.current) return
            const center = map.current.getCenter()
            const zoom = map.current.getZoom()
            const pitch = map.current.getPitch()
            const bearing = map.current.getBearing()
            
            setIs3D(pitch > 10)
            
            console.log(`Camera: Center [${center.lng.toFixed(4)}, ${center.lat.toFixed(4)}], Zoom ${zoom.toFixed(2)}, Pitch ${pitch.toFixed(0)}, Bearing ${bearing.toFixed(0)}`)
            debouncedReloadTrails()
          })
          map.current.on('zoomend', debouncedReloadTrails)

          // Add user location marker if already available
          if (userLocationRef.current) {
            markerRef.current = new mapboxgl.Marker()
              .setLngLat([userLocationRef.current.lng, userLocationRef.current.lat])
              .addTo(map.current)
          }

          // Initial data load
          reloadTrails()
        } catch (error) {
          console.error('Error initializing map:', error)
        }
      })
    })

    return () => {
      cancelled = true
      markerRef.current = null
      if (map.current) {
        map.current.remove()
        map.current = null
      }
      if (reloadTimeoutRef.current) clearTimeout(reloadTimeoutRef.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onLoadingChange, debouncedReloadTrails, reloadTrails])

  // Update marker when user location changes without reinitializing the map
  useEffect(() => {
    if (!map.current || !mapboxglRef.current) return
    if (!userLocation) {
      markerRef.current?.remove()
      markerRef.current = null
      return
    }
    if (markerRef.current) {
      markerRef.current.setLngLat([userLocation.lng, userLocation.lat])
    } else if (map.current.loaded()) {
      markerRef.current = new mapboxglRef.current.Marker()
        .setLngLat([userLocation.lng, userLocation.lat])
        .addTo(map.current)
    }
  }, [userLocation])

  const flyToTrail = useCallback((trail: Trail) => {
    if (!map.current) return
    
    let geometry: TrailGeometry
    if (typeof trail.geometry === 'string') {
      try {
        geometry = JSON.parse(trail.geometry) as TrailGeometry
      } catch (e) {
        console.error('Error parsing geometry for flyTo:', e)
        return
      }
    } else {
      geometry = trail.geometry as TrailGeometry
    }

    if (!geometry || !geometry.coordinates) return

    let center: LngLatLike
    if (geometry.type === 'LineString') {
      center = (geometry.coordinates as number[][])[0] as [number, number]
    } else {
      center = (geometry.coordinates as number[][][])[0][0] as [number, number]
    }
    map.current.flyTo({ center, zoom: 14, duration: 2000 })
    setSelectedTrail(trail)
  }, [])


  const centerOnUser = useCallback(() => {
    if (!map.current || !userLocation) return
    map.current.flyTo({ center: [userLocation.lng, userLocation.lat], zoom: 12, duration: 1000 })
  }, [userLocation])

  const toggle3D = useCallback(() => {
    if (!map.current) return
    const currentPitch = map.current.getPitch()
    const nextPitch = currentPitch > 10 ? 0 : 45
    map.current.easeTo({ pitch: nextPitch, duration: 1000 })
    setIs3D(nextPitch > 10)
  }, [])

  const zoomIn = useCallback(() => {
    if (!map.current) return
    map.current.zoomIn()
  }, [])

  const zoomOut = useCallback(() => {
    if (!map.current) return
    map.current.zoomOut()
  }, [])

  return { mapContainer, selectedTrail, setSelectedTrail, trailCount, allVisibleTrails, lengthRange, is3D, toggle3D, flyToTrail, centerOnUser, zoomIn, zoomOut }
}
