interface LocationErrorProps {
  error: string
}

export default function LocationError({ error }: LocationErrorProps) {
  return (
    <div className="location-error absolute top-4 left-4 z-10 bg-red-500 text-white p-2 rounded">
      {error}
    </div>
  )
} 