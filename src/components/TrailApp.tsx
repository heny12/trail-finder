'use client'

import { useState, useEffect } from 'react'
import Script from 'next/script'
import { useUserLocation } from '@/hooks/useUserLocation'
import TrailMap from '@/components/TrailMap'
import TrailLegend from '@/components/TrailLegend'
import LoadingSpinner from '@/components/LoadingSpinner'
import LocationError from '@/components/LocationError'
import TrailSidebar from '@/components/TrailSidebar'
import SearchBar from '@/components/SearchBar'
import StatsBadge from '@/components/StatsBadge'
import FilterPanel, { FilterState } from '@/components/FilterPanel'
import MapControls from '@/components/MapControls'
import WelcomeModal, { WELCOME_STORAGE_KEY } from '@/components/WelcomeModal'
import { Trail } from '@/types/trail'

export default function TrailApp() {
  const { userLocation, locationError } = useUserLocation()
  const [isMobile, setIsMobile] = useState(false)
  const [showWelcome, setShowWelcome] = useState(false)
  const [isLoadingTrails, setIsLoadingTrails] = useState(true)
  const [selectedTrail, setSelectedTrail] = useState<Trail | null>(null)
  const [trailCount, setTrailCount] = useState(0)
  const [visibleTrails, setVisibleTrails] = useState<Trail[]>([])
  const [lengthRange, setLengthRange] = useState({ min: 0, max: 50 })
  const [flyToMethod, setFlyToMethod] = useState<((trail: Trail) => void) | null>(null)
  const [centerOnUserMethod, setCenterOnUserMethod] = useState<(() => void) | null>(null)
  const [zoomInMethod, setZoomInMethod] = useState<(() => void) | null>(null)
  const [zoomOutMethod, setZoomOutMethod] = useState<(() => void) | null>(null)
  const [is3D, setIs3D] = useState(true)
  const [toggle3DMethod, setToggle3DMethod] = useState<(() => void) | null>(null)
  const [filters, setFilters] = useState<FilterState>({ minLength: 0, maxLength: 50 })

  useEffect(() => {
    if (!localStorage.getItem(WELCOME_STORAGE_KEY)) setShowWelcome(true)
  }, [])

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const helpBtn = (
    <button
      onClick={() => setShowWelcome(true)}
      title="About TrailScout"
      style={{
        width: '36px', height: '36px', flexShrink: 0,
        borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--glass-bg)',
        border: '1px solid var(--glass-border)',
        color: 'var(--text-muted)',
        fontSize: '14px', fontWeight: 700,
        cursor: 'pointer',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        transition: 'all 0.2s'
      }}
      onMouseEnter={e => { e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.borderColor = 'var(--accent)' }}
      onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--glass-border)' }}
    >
      ?
    </button>
  )

  const mapControls = (
    <MapControls
      is3D={is3D}
      onToggle3D={() => toggle3DMethod?.()}
      onLocate={() => centerOnUserMethod?.()}
      onZoomIn={() => zoomInMethod?.()}
      onZoomOut={() => zoomOutMethod?.()}
    />
  )

  const map = (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
      <TrailMap
        userLocation={userLocation}
        onLoadingChange={setIsLoadingTrails}
        filters={filters}
        onTrailSelect={setSelectedTrail}
        onCountChange={setTrailCount}
        onVisibleTrailsChange={setVisibleTrails}
        onRangeChange={setLengthRange}
        on3DChange={setIs3D}
        setToggle3DMethod={setToggle3DMethod}
        setFlyToMethod={setFlyToMethod}
        setCenterOnUserMethod={setCenterOnUserMethod}
        setZoomInMethod={setZoomInMethod}
        setZoomOutMethod={setZoomOutMethod}
      />
    </div>
  )

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', background: '#0f172a' }}>
      <WelcomeModal open={showWelcome} onClose={() => setShowWelcome(false)} />

      {trailCount > 0 && (
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2952533015535206"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      )}

      {locationError && <LocationError error={locationError} />}

      {map}

      {isMobile ? (
        <>
          {/* Mobile: compact top bar */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 60, padding: '10px 10px 0' }}>
            {/* Row 1: logo + title + controls */}
            <div className="glass" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px' }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '8px', overflow: 'hidden', background: 'rgba(255,255,255,0.05)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src="/logo.png" alt="TrailScout" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h1 className="heading" style={{ fontSize: '16px', margin: 0, lineHeight: 1.1 }}>TrailScout</h1>
                <p style={{ fontSize: '8px', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', margin: 0 }}>Washington State</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                <FilterPanel filters={filters} onFilterChange={setFilters} isMobile />
                {helpBtn}
              </div>
            </div>

            {/* Row 2: search */}
            <div style={{ marginTop: '8px' }}>
              <SearchBar trails={visibleTrails} onSelect={(trail) => flyToMethod?.(trail)} />
            </div>
          </div>

          {/* Mobile: stats bottom-left */}
          <div style={{ position: 'absolute', bottom: '20px', left: '10px', zIndex: 40 }}>
            <StatsBadge count={trailCount} loading={isLoadingTrails} />
          </div>

          {/* Mobile: map controls bottom-right */}
          <div style={{ position: 'absolute', bottom: '20px', right: '10px', zIndex: 50 }}>
            {mapControls}
          </div>

          {/* Mobile: trail detail bottom sheet */}
          {selectedTrail && (
            <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100, maxHeight: '55vh' }}>
              <TrailSidebar trail={selectedTrail} onClose={() => setSelectedTrail(null)} bottomSheet />
            </div>
          )}

          {isLoadingTrails && (
            <div style={{ position: 'absolute', top: '130px', left: '50%', transform: 'translateX(-50%)', zIndex: 70 }}>
              <LoadingSpinner />
            </div>
          )}
        </>
      ) : (
        <>
          {/* Desktop: left column — branding + search */}
          <div style={{
            position: 'absolute', top: '20px', left: '20px', zIndex: 60,
            width: '320px', height: 'calc(100vh - 40px)',
            display: 'flex', flexDirection: 'column', gap: '12px',
            pointerEvents: 'none'
          }}>
            <div className="glass p-4 flex items-center gap-4 shadow-2xl" style={{ pointerEvents: 'auto', width: '100%' }}>
              <div style={{ borderRadius: '12px', overflow: 'hidden', width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)' }}>
                <img src="/logo.png" alt="TrailScout Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
              <div>
                <h1 className="heading" style={{ fontSize: '22px', margin: 0, lineHeight: 1.1 }}>TrailScout</h1>
                <p style={{ fontSize: '9px', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', margin: 0 }}>Washington State</p>
              </div>
            </div>

            <div style={{ pointerEvents: 'auto' }}>
              <SearchBar trails={visibleTrails} onSelect={(trail) => flyToMethod?.(trail)} />
            </div>
          </div>

          {/* Desktop: right column — filter + sidebar */}
          <div style={{
            position: 'absolute', top: '20px', right: '20px', zIndex: 60,
            width: '320px',
            display: 'flex', flexDirection: 'column', gap: '12px',
            alignItems: 'flex-end',
            pointerEvents: 'none'
          }}>
            <div style={{ pointerEvents: 'auto', zIndex: 70, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FilterPanel filters={filters} onFilterChange={setFilters} />
              {helpBtn}
            </div>

            <div style={{ pointerEvents: 'auto', zIndex: 60, width: '100%', maxHeight: 'calc(100vh - 220px)', display: 'flex', flexDirection: 'column' }}>
              {selectedTrail && (
                <TrailSidebar trail={selectedTrail} onClose={() => setSelectedTrail(null)} />
              )}
            </div>
          </div>

          {/* Desktop: map controls bottom-right */}
          <div style={{ position: 'absolute', bottom: '31px', right: '20px', zIndex: 50 }}>
            {mapControls}
          </div>

          {/* Desktop: stats + legend bottom-left */}
          <div style={{
            position: 'absolute', bottom: '20px', left: '20px', zIndex: 40,
            display: 'flex', flexDirection: 'column', gap: '12px'
          }}>
            <StatsBadge count={trailCount} loading={isLoadingTrails} />
            <TrailLegend min={lengthRange.min} max={lengthRange.max} />
          </div>

          {isLoadingTrails && (
            <div style={{ position: 'absolute', bottom: '150px', left: '50%', transform: 'translateX(-50%)', zIndex: 70 }}>
              <LoadingSpinner />
            </div>
          )}
        </>
      )}
    </div>
  )
}
