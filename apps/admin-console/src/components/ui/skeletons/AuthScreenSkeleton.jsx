import { Skeleton } from "@/components/ui/Skeleton";

export function AuthScreenSkeleton() {
  return (
    <div
      className="flex min-h-screen w-full flex-col bg-surface lg:flex-row"
      aria-busy="true"
      aria-label="Loading sign in"
    >
      <div className="order-2 flex w-full flex-col justify-between gap-8 bg-sidebar px-5 py-10 sm:px-10 lg:order-1 lg:w-[51%] lg:p-8 xl:p-12">
        <div className="space-y-6">
          <div className="hidden items-center gap-3 lg:flex">
            <div className="size-10 rounded-xl bg-white/12 animate-pulse" />
            <div className="h-5 w-32 rounded bg-white/14 animate-pulse" />
          </div>
          <div className="h-7 w-52 rounded-full bg-white/10 animate-pulse" />
          <div className="space-y-2.5">
            <div className="h-9 w-4/5 rounded-xl bg-white/14 animate-pulse" />
            <div className="h-9 w-3/5 rounded-xl bg-white/10 animate-pulse" />
          </div>
          <div className="grid grid-cols-1 gap-2.5 pt-1 md:grid-cols-2 lg:grid-cols-1">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-16 w-full rounded-2xl bg-white/8 animate-pulse"
              />
            ))}
          </div>
        </div>
        <div className="h-4 w-48 rounded bg-white/10 animate-pulse" />
      </div>

      <div className="order-1 flex flex-1 flex-col justify-between px-5 py-6 sm:px-10 lg:order-2 lg:min-h-screen lg:px-14">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-28 rounded-xl lg:hidden" />
          <Skeleton className="ms-auto h-5 w-48 rounded-lg" />
        </div>
        <div className="mx-auto my-8 w-full max-w-md space-y-5">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48 rounded-xl" />
            <Skeleton className="h-4 w-72 rounded-lg" />
          </div>
          <div className="space-y-4 pt-2">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-full" />
          </div>
        </div>
        <div className="mx-auto flex w-full max-w-md justify-between border-t border-line pt-4">
          <Skeleton className="h-3.5 w-36" />
          <Skeleton className="h-3.5 w-32" />
        </div>
      </div>
    </div>
  );
};