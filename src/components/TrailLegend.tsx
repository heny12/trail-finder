export default function TrailLegend({ min, max }: { min: number, max: number }) {
  const mid = (min + max) / 2

  return (
    <div className="glass p-4 rounded-2xl shadow-xl border border-white/20" style={{ minWidth: '200px' }}>
      <p className="heading" style={{ fontSize: '10px', marginBottom: '12px', letterSpacing: '0.05em' }}>Trail Distance (mi)</p>
      
      <div className="relative h-2 w-full rounded-full" style={{ background: 'linear-gradient(to right, #4ade80, #facc15, #f97316, #ef4444)' }}>
        <div className="absolute -bottom-6 left-0 text-[10px] font-bold text-muted">{min.toFixed(1)}</div>
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-muted">{mid.toFixed(1)}</div>
        <div className="absolute -bottom-6 right-0 text-[10px] font-bold text-muted">{max.toFixed(1)}</div>
      </div>
      
      <div style={{ height: '16px' }} />
    </div>
  )
}