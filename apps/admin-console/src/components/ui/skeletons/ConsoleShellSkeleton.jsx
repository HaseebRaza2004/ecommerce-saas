import { Skeleton } from "../Skeleton";

export function ConsoleShellSkeleton() {
  return (
    <div
      className="console-canvas flex min-h-screen w-full"
      aria-busy="true"
      aria-label="Loading workspace"
    >
      <aside className="hidden w-63 shrink-0 p-3 pe-0 lg:block">
        <div className="flex h-[calc(100vh-24px)] flex-col justify-between rounded-3xl border border-white/10 bg-sidebar p-4 shadow-xl">
          <div className="space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="size-9 rounded-xl bg-white/12 animate-pulse" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-24 rounded bg-white/14 animate-pulse" />
                <div className="h-2.5 w-16 rounded bg-white/8 animate-pulse" />
              </div>
            </div>
            <div className="space-y-2.5 pt-2">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-9 w-full rounded-2xl bg-white/8 animate-pulse"
                />
              ))}
            </div>
          </div>
          <div className="h-12 w-full rounded-2xl bg-white/8 animate-pulse" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="px-3 pt-3 sm:px-5">
          <div className="flex h-15 items-center justify-between gap-4 rounded-full border border-line bg-surface/90 px-4 shadow-card">
            <Skeleton className="h-4 w-32 rounded-full" />
            <Skeleton className="hidden h-9 w-80 rounded-full md:block" />
            <div className="flex items-center gap-2">
              <Skeleton className="size-9 rounded-full" />
              <Skeleton className="h-9 w-20 rounded-full" />
            </div>
          </div>
        </div>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-3 sm:p-5">
          <div className="space-y-2">
            <Skeleton className="h-7 w-56 rounded-xl" />
            <Skeleton className="h-3.5 w-72 rounded-lg" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="space-y-4 rounded-2xl border border-line bg-surface p-5 shadow-card"
              >
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="size-8 rounded-xl" />
                </div>
                <Skeleton className="h-7 w-28" />
                <Skeleton className="h-4 w-36 rounded-full" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
            <Skeleton className="h-64 rounded-2xl lg:col-span-3" />
            <Skeleton className="h-64 rounded-2xl lg:col-span-2" />
          </div>
        </main>
      </div>
    </div>
  );
};