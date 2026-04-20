export const SkeletonRow = ({ cols = 4 }) => (
  <tr className="animate-pulse">
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="px-4 py-3">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
      </td>
    ))}
  </tr>
);

export const SkeletonTable = ({ rows = 3, cols = 4 }) => (
  <>
    {Array.from({ length: rows }).map((_, i) => (
      <SkeletonRow key={i} cols={cols} />
    ))}
  </>
);

export const EmptyState = ({ message = 'No data found', icon }) => (
  <tr>
    <td colSpan={100}>
      <div className="py-16 flex flex-col items-center gap-3 text-gray-400">
        {icon || (
          <svg className="w-12 h-12 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2a4 4 0 014-4h0a4 4 0 014 4v2M3 17v-1a6 6 0 016-6h6a6 6 0 016 6v1" />
          </svg>
        )}
        <span className="text-sm">{message}</span>
      </div>
    </td>
  </tr>
);
