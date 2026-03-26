export default function SkeletonChart() {
  return (
    <div className="bg-gray-900 rounded-lg border border-gray-800 shadow-sm animate-pulse">
      <div className="px-6 py-4 border-b border-gray-800">
        <div className="h-6 bg-gray-200 rounded w-32 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-48"></div>
      </div>
      <div className="p-6">
        <div className="h-80 bg-gray-100 rounded-lg flex items-end justify-between px-4 pb-4">
          {Array.from({ length: 7 }).map((_, index) => (
            <div
              key={index}
              className="bg-gray-200 rounded-t"
              style={{
                height: `${Math.random() * 60 + 20}%`,
                width: '12%'
              }}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}
