export default function LoadingSpinner() {
  return (
    <div className="loading-overlay absolute top-16 right-16 z-20 flex items-center justify-center">
      <div className="loading-spinner bg-white bg-opacity-90 rounded-lg p-4 shadow-lg">
        <div className="spinner"></div>
        <p className="mt-2 text-gray-600 font-medium text-sm">Loading trails...</p>
      </div>
    </div>
  )
} 