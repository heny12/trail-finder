'use client'

import { useEffect } from 'react'
import { useTrailMap } from '@/hooks/useTrailMap'
import { Trail, UserLocation } from '@/types/trail'
import { FilterState } from './FilterPanel'

interface TrailMapProps {
  userLocation: UserLocation | null
  onLoadingChange: (loading: boolean) => void
  filters: FilterState
  onTrailSelect: (trail: Trail | null) => void
  onCountChange: (count: number) => void
  onVisibleTrailsChange: (trails: Trail[]) => void
  onRangeChange: (range: { min: number, max: number }) => void
  on3DChange: (is3D: boolean) => void
  setToggle3DMethod: (method: (() => void) | null) => void
  setFlyToMethod: (method: ((trail: Trail) => void) | null) => void
  setCenterOnUserMethod: (method: (() => void) | null) => void
  setZoomInMethod: (method: (() => void) | null) => void
  setZoomOutMethod: (method: (() => void) | null) => void
}

export default function TrailMap({
  userLocation,
  onLoadingChange,
  filters,
  onTrailSelect,
  onCountChange,
  onVisibleTrailsChange,
  onRangeChange,
  on3DChange,
  setToggle3DMethod,
  setFlyToMethod,
  setCenterOnUserMethod,
  setZoomInMethod,
  setZoomOutMethod
}: TrailMapProps) {
  const {
    mapContainer,
    selectedTrail,
    trailCount,
    allVisibleTrails,
    lengthRange,
    is3D,
    toggle3D,
    flyToTrail,
    centerOnUser,
    zoomIn,
    zoomOut
  } = useTrailMap(userLocation, onLoadingChange, filters)

  useEffect(() => {
    onTrailSelect(selectedTrail)
  }, [selectedTrail, onTrailSelect])

  useEffect(() => {
    onCountChange(trailCount)
  }, [trailCount, onCountChange])

  useEffect(() => {
    onVisibleTrailsChange(allVisibleTrails)
  }, [allVisibleTrails, onVisibleTrailsChange])

  useEffect(() => {
    onRangeChange(lengthRange)
  }, [lengthRange, onRangeChange])

  useEffect(() => {
    on3DChange(is3D)
  }, [is3D, on3DChange])

  useEffect(() => {
    setToggle3DMethod(() => toggle3D)
  }, [toggle3D, setToggle3DMethod])

  useEffect(() => {
    setFlyToMethod(() => flyToTrail)
    setCenterOnUserMethod(() => centerOnUser)
  }, [flyToTrail, centerOnUser, setFlyToMethod, setCenterOnUserMethod])

  useEffect(() => {
    setZoomInMethod(() => zoomIn)
    setZoomOutMethod(() => zoomOut)
  }, [zoomIn, zoomOut, setZoomInMethod, setZoomOutMethod])

  return <div ref={mapContainer} className="w-full h-full" style={{ width: '100%', height: '100%' }} />
}