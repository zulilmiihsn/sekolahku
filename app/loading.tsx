export default function RootLoading() {
  return (
    <div
      className="min-h-[60dvh] max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 animate-pulse"
      role="status"
      aria-label="Memuat halaman"
    >
      <div className="space-y-3 max-w-xl">
        <div className="h-8 w-2/3 rounded-lg bg-slate-200" />
        <div className="h-4 w-full rounded bg-slate-200/80" />
        <div className="h-4 w-5/6 rounded bg-slate-200/60" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="aspect-video rounded-xl bg-slate-200/80" />
            <div className="h-4 w-3/4 rounded bg-slate-200" />
            <div className="h-3 w-full rounded bg-slate-100" />
          </div>
        ))}
      </div>
      <span className="sr-only">Memuat konten...</span>
    </div>
  )
}
