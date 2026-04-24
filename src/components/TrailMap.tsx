'use client'

import { useTrailMap } from '@/hooks/useTrailMap'
import { UserLocation } from '@/types/trail'

interface TrailMapProps {
  userLocation: UserLocation | null
  onLoadingChange: (loading: boolean) => void
}

export default function TrailMap({ userLocation, onLoadingChange }: TrailMapProps) {
  const { mapContainer } = useTrailMap(userLocation, onLoadingChange)

  return <div ref={mapContainer} className="w-full h-full" />
} 