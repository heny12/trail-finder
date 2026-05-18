interface LocationErrorProps {
  error: string
}

export default function LocationError({ error }: LocationErrorProps) {
  return (
    <div className="absolute top-5 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4">
      <div className="glass bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400 p-4 rounded-2xl flex items-center gap-3 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-300">
        <div className="bg-red-500 rounded-full p-1.5 flex-shrink-0">
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold">Location Access Required</p>
          <p className="text-xs opacity-90">{error}</p>
        </div>
        <button 
          onClick={() => window.location.reload()} 
          className="text-xs font-bold hover:bg-red-500/20 px-3 py-1.5 rounded-lg transition-colors"
        >
          Retry
        </button>
      </div>
    </div>
  )
}