export default function LoadingSpinner() {
  return (
    <div className="relative z-[70] pointer-events-none">
      <div className="glass px-4 py-3 rounded-2xl flex items-center gap-3 shadow-2xl border-white/20 animate-in fade-in slide-in-from-bottom-4 duration-300">
        <div className="spinner"></div>
        <p className="text-sm font-bold text-gray-700 dark:text-gray-300">Loading Trail Data...</p>
      </div>
    </div>
  )
}