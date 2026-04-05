export function MapFallback() {
  return (
    <div className="flex h-full min-h-[50vh] w-full flex-col items-center justify-center gap-4 bg-gradient-to-b from-nirbhaya-bg to-nirbhaya-surface px-6 text-center">
      <div
        className="h-28 w-28 rounded-2xl border border-nirbhaya-border bg-nirbhaya-surface/80 shadow-inner"
        aria-hidden
      >
        <svg
          viewBox="0 0 100 100"
          className="h-full w-full text-nirbhaya-muted opacity-90"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M20 75 L50 25 L80 75 Z" />
          <circle cx="50" cy="48" r="6" />
          <path d="M35 60 h30" strokeDasharray="4 4" />
        </svg>
      </div>
      <div>
        <p className="text-lg font-semibold text-gray-900">Map preview</p>
        <p className="mt-2 max-w-sm text-sm text-gray-600">
          The interactive map uses OpenStreetMap and should load automatically. If
          this message appears, refresh the page or check your network connection.
        </p>
      </div>
    </div>
  );
}
