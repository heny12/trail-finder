'use client'

import { useEffect, useRef, useCallback } from 'react'
import type { Map as MapboxMap, LngLatBounds, GeoJSONSource } from 'mapbox-gl'
import { Trail, UserLocation, TrailGeometry } from '@/types/trail'

export function useTrailMap(userLocation: UserLocation | null, onLoadingChange: (loading: boolean) => void) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<MapboxMap | null>(null)
  const reloadTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isReloadingRef = useRef(false)
  const highlightedTrailIdRef = useRef<number | null>(null)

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

    if (!map.current) return

    const features = trailsData.map((trail: Trail) => {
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
      if (!geometry || !geometry.coordinates) {
        console.warn('Trail has no valid geometry:', trail.id, trail.name)
        return null
      }
      return {
        type: 'Feature' as const,
        properties: {
          id: trail.id,
          name: trail.name,
          length: trail.length || 0,
          elevation: trail.elevation,
          trailType: trail.trailType,
          surface: trail.surface,
          condition: trail.condition
        },
        geometry: geometry
      }
    }).filter((feature): feature is NonNullable<typeof feature> => feature !== null)

    const geojsonData: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: features as GeoJSON.Feature[]
    }

    if (map.current.getSource('trails')) {
      map.current.setPaintProperty('trails-highlight', 'line-opacity', 0)
      map.current.setFilter('trails-highlight', null)

      const source = map.current.getSource('trails') as GeoJSONSource
      source.setData(geojsonData)

      if (highlightedTrailIdRef.current !== null) {
        map.current.setFilter('trails-highlight', ['==', ['get', 'id'], highlightedTrailIdRef.current])
        map.current.setPaintProperty('trails-highlight', 'line-opacity', 1)
      }
    } else {
      map.current.addSource('trails', { type: 'geojson', data: geojsonData })

      map.current.addLayer({
        id: 'trails-click-target',
        type: 'line',
        source: 'trails',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': 'transparent', 'line-width': 8 }
      })

      map.current.addLayer({
        id: 'trails',
        type: 'line',
        source: 'trails',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': [
            'interpolate', ['linear'], ['coalesce', ['get', 'length'], 0],
            1, '#00ff00', 25, '#ffa500', 50, '#ff0000'
          ],
          'line-width': 2
        }
      })

      map.current.addLayer({
        id: 'trails-highlight',
        type: 'line',
        source: 'trails',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#ffff00', 'line-width': 4, 'line-opacity': 0 }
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
          if (isNaN(trailId)) return
          highlightedTrailIdRef.current = trailId
          map.current.setFilter('trails-highlight', ['==', ['get', 'id'], trailId])
          map.current.setPaintProperty('trails-highlight', 'line-opacity', 1)
          const popupContent = `
            <h3>${properties.name || 'Unnamed Trail'}</h3>
            <p><strong>Length:</strong> ${properties.length?.toFixed(1) || 'N/A'} miles</p>
            <p><strong>Surface:</strong> ${properties.surface || 'N/A'}</p>
          `
          import('mapbox-gl').then(({ default: mapboxgl }) => {
            if (!map.current) return
            new mapboxgl.Popup().setLngLat(e.lngLat).setHTML(popupContent).addTo(map.current)
          })
        }
      })

      map.current.on('click', (e) => {
        if (!map.current) return
        const clickedFeatures = map.current.queryRenderedFeatures(e.point, { layers: ['trails-click-target'] })
        if (clickedFeatures.length === 0) {
          map.current.setFilter('trails-highlight', null)
          map.current.setPaintProperty('trails-highlight', 'line-opacity', 0)
          highlightedTrailIdRef.current = null
        }
      })
    }

    onLoadingChange(false)
    isReloadingRef.current = false
  }, [getTrails, onLoadingChange])

  const debouncedReloadTrails = useCallback(() => {
    if (reloadTimeoutRef.current) clearTimeout(reloadTimeoutRef.current)
    reloadTimeoutRef.current = setTimeout(() => { reloadTrails() }, 1000)
  }, [reloadTrails])

  useEffect(() => {
    if (!mapContainer.current) return

    let cancelled = false

    import('mapbox-gl').then(({ default: mapboxgl }) => {
      if (cancelled || !mapContainer.current) return

      mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || ''

      const initialCenter = userLocation
        ? [userLocation.lng, userLocation.lat] as [number, number]
        : [-121.7596, 46.8523] as [number, number]
      const initialZoom = userLocation ? 12 : 10

      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/hdchipman/cmbu698w1001601st0mn26tr0',
        center: initialCenter,
        zoom: initialZoom,
        pitch: 45,
        bearing: 0,
        minZoom: 10
      })

      if (userLocation) {
        new mapboxgl.Marker()
          .setLngLat([userLocation.lng, userLocation.lat])
          .addTo(map.current)

        map.current.flyTo({ center: [userLocation.lng, userLocation.lat], zoom: 12, duration: 1000 })
      }

      map.current.on('load', async () => {
        try {
          const currentBounds = map.current?.getBounds() || undefined
          const trailsData = await getTrails(currentBounds)
          if (!map.current) return

          const features = trailsData.map((trail: Trail) => {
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
            if (!geometry || !geometry.coordinates) {
              console.warn('Trail has no valid geometry:', trail.id, trail.name)
              return null
            }
            return {
              type: 'Feature' as const,
              properties: {
                id: trail.id,
                name: trail.name,
                length: trail.length || 0,
                elevation: trail.elevation,
                trailType: trail.trailType,
                surface: trail.surface,
                condition: trail.condition
              },
              geometry: geometry
            }
          }).filter((feature): feature is NonNullable<typeof feature> => feature !== null)

          const geojsonData: GeoJSON.FeatureCollection = {
            type: 'FeatureCollection',
            features: features as GeoJSON.Feature[]
          }

          map.current.addSource('trails', { type: 'geojson', data: geojsonData })

          map.current.addSource('test-line', {
            type: 'geojson',
            data: {
              type: 'Feature', properties: {},
              geometry: { type: 'LineString', coordinates: [[-121.7596, 46.8523], [-121.7596, 46.8623]] }
            }
          })
          map.current.addLayer({ id: 'test-line', type: 'line', source: 'test-line', paint: { 'line-color': '#ff0000', 'line-width': 3 } })

          map.current.addLayer({
            id: 'trails-click-target',
            type: 'line', source: 'trails',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: { 'line-color': 'transparent', 'line-width': 8 }
          })

          map.current.addLayer({
            id: 'trails',
            type: 'line', source: 'trails',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: {
              'line-color': [
                'interpolate', ['linear'], ['coalesce', ['get', 'length'], 0],
                1, '#00ff00', 25, '#ffa500', 50, '#ff0000'
              ],
              'line-width': 2
            }
          })

          map.current.addLayer({
            id: 'trails-highlight',
            type: 'line', source: 'trails',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: { 'line-color': '#ffff00', 'line-width': 4, 'line-opacity': 0 }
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
              if (isNaN(trailId)) return
              highlightedTrailIdRef.current = trailId
              map.current.setFilter('trails-highlight', ['==', ['get', 'id'], trailId])
              map.current.setPaintProperty('trails-highlight', 'line-opacity', 1)
              const popupContent = `
                <h3>${properties.name || 'Unnamed Trail'}</h3>
                <p><strong>Length:</strong> ${properties.length?.toFixed(1) || 'N/A'} miles</p>
                <p><strong>Surface:</strong> ${properties.surface || 'N/A'}</p>
              `
              new mapboxgl.Popup().setLngLat(e.lngLat).setHTML(popupContent).addTo(map.current)
            }
          })

          map.current.on('click', (e) => {
            if (!map.current) return
            const clickedFeatures = map.current.queryRenderedFeatures(e.point, { layers: ['trails-click-target'] })
            if (clickedFeatures.length === 0) {
              map.current.setFilter('trails-highlight', null)
              map.current.setPaintProperty('trails-highlight', 'line-opacity', 0)
              highlightedTrailIdRef.current = null
            }
          })

          map.current.on('moveend', debouncedReloadTrails)
          map.current.on('zoomend', debouncedReloadTrails)

          onLoadingChange(false)
        } catch (error) {
          console.error('Error loading trails:', error)
        }
      })
    })

    return () => {
      cancelled = true
      if (map.current) {
        map.current.remove()
        map.current = null
      }
      if (reloadTimeoutRef.current) clearTimeout(reloadTimeoutRef.current)
    }
  }, [userLocation, onLoadingChange, debouncedReloadTrails, getTrails])

  return { mapContainer }
}
