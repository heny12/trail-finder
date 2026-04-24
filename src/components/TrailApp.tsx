'use client'

import { useState } from 'react'
import { useUserLocation } from '@/hooks/useUserLocation'
import TrailMap from '@/components/TrailMap'
import TrailLegend from '@/components/TrailLegend'
import LoadingSpinner from '@/components/LoadingSpinner'
import LocationError from '@/components/LocationError'

export default function TrailApp() {
  const { userLocation, locationError } = useUserLocation()
  const [isLoadingTrails, setIsLoadingTrails] = useState(false)

  return (
    <div className="w-full h-screen">
      {locationError && <LocationError error={locationError} />}

      {isLoadingTrails && <LoadingSpinner />}

      <TrailMap
        userLocation={userLocation}
        onLoadingChange={setIsLoadingTrails}
      />

      <TrailLegend />
    </div>
  )
}
