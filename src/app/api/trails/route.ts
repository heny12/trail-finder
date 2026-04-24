import { NextResponse } from 'next/server'
import { searchByBbox } from '@/lib/trailStore'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const minLng = parseFloat(searchParams.get('minLng') || '-180')
  const minLat = parseFloat(searchParams.get('minLat') || '-90')
  const maxLng = parseFloat(searchParams.get('maxLng') || '180')
  const maxLat = parseFloat(searchParams.get('maxLat') || '90')

  const trails = searchByBbox(minLng, minLat, maxLng, maxLat)
  console.log(`Returning ${trails.length} trails within bounding box [${minLng}, ${minLat}, ${maxLng}, ${maxLat}]`)
  return NextResponse.json(trails)
}
