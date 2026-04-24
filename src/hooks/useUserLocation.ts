'use client'

import { useEffect, useState } from 'react'
import { UserLocation } from '@/types/trail'

export function useUserLocation() {
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null)
  const [locationError, setLocationError] = useState<string | null>(null)

  // Function to get user's location
  const getUserLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lng: position.coords.longitude,
          lat: position.coords.latitude
        })
      },
      (error) => {
        setLocationError('Unable to retrieve your location')
        console.error('Error getting location:', error)
      }
    )
  }

  useEffect(() => {
    // Get user's location when component mounts
    getUserLocation()
  }, [])

  return { userLocation, locationError }
} 