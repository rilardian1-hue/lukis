export default function Loading() {
  return (
    <div className="flex min-h-screen bg-[#121212]">
      <aside className="hidden w-64 shrink-0 border-r border-white/5 bg-[#1A1A1A] p-5 lg:block">
        <div className="h-6 w-36 animate-pulse rounded-md bg-white/10" />
        <div className="mt-6 h-10 w-full animate-pulse rounded-md bg-amber-600/20" />
        <div className="mt-8 space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-9 w-full animate-pulse rounded-md bg-white/5" />
          ))}
        </div>
      </aside>

      <div className="flex-1">
        <header className="flex h-16 items-center justify-between border-b border-white/5 bg-[#1A1A1A] px-6">
          <div className="h-4 w-44 animate-pulse rounded bg-white/10" />
          <div className="h-8 w-64 animate-pulse rounded-md bg-white/5" />
        </header>
        <main className="mx-auto max-w-7xl space-y-8 p-6 lg:p-10">
          <div className="space-y-4 border-b border-white/5 pb-8">
            <div className="h-5 w-48 animate-pulse rounded bg-amber-500/15" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-white/10" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-white/5" />
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-lg border border-white/5 bg-[#1E1E1E]" />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

