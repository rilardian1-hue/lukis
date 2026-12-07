export default function Loading() {
  return (
    <div className="flex min-h-screen bg-[#F7F1E6]">
      <aside className="hidden w-64 shrink-0 border-r border-ink-line bg-ink-surface p-5 lg:block">
        <div className="skeleton h-6 w-36 rounded-md" />
        <div className="skeleton mt-6 h-10 w-full rounded-md" />
        <div className="mt-8 space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-9 w-full rounded-md" />
          ))}
        </div>
      </aside>

      <div className="flex-1">
        <header className="flex h-16 items-center justify-between border-b border-ink-line bg-ink-surface px-6">
          <div className="skeleton h-4 w-44 rounded" />
          <div className="skeleton h-8 w-64 rounded-md" />
        </header>
        <main className="mx-auto max-w-7xl space-y-8 p-6 lg:p-10">
          <div className="space-y-4 border-b border-ink-line pb-8">
            <div className="skeleton h-5 w-48 rounded" />
            <div className="skeleton h-10 w-3/4 rounded" />
            <div className="skeleton h-4 w-1/2 rounded" />
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-80 rounded-xl2 border border-ink-line" />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

