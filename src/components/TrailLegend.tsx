export default function TrailLegend() {
  return (
    <div className="absolute bottom-5 right-5 bg-white p-4 rounded-lg shadow-lg border border-gray-200 z-50 min-w-[220px]">
      <div className="flex items-baseline mb-3">
        <h4 className="text-base font-semibold text-gray-800 m-0">Trail Length</h4>
        <span className="text-xs text-gray-500 ml-1">(miles)</span>
      </div>
      <div>
        <div className="h-6 bg-gradient-to-r from-green-500 via-orange-500 to-red-500 rounded border border-gray-300 mb-2"></div>
        <div className="flex justify-between text-xs text-gray-500 font-medium">
          <span>1</span>
          <span>25</span>
          <span>50+</span>
        </div>
      </div>
    </div>
  )
} 