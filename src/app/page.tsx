'use client'

import dynamic from 'next/dynamic'

const TrailApp = dynamic(() => import('@/components/TrailApp'), { ssr: false })

export default function Home() {
  return <TrailApp />
}
