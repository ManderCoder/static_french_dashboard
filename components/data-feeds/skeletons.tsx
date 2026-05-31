import { Skeleton } from "@/components/ui/skeleton";

export function RithmicInfoSkeleton() {
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_4px_24px_rgb(0,0,0,0.05)] sm:p-8">
      <div className="grid grid-cols-1 gap-8 divide-y divide-dark-green/8 sm:grid-cols-2 sm:gap-12 sm:divide-x sm:divide-y-0">
        <div className="space-y-2 pb-8 sm:pb-0 sm:pr-10">
          <p className="text-sm font-bold text-dark-green">Nom d&apos;utilisateur</p>
          <div className="flex items-center justify-between gap-2 mt-1">
            <Skeleton className="h-5 w-32 rounded-md bg-gray-100" />
            <Skeleton className="h-7 w-7 rounded-lg bg-gray-100" />
          </div>
        </div>
        <div className="space-y-2 pt-8 sm:pt-0 sm:pl-10">
          <p className="text-sm font-bold text-dark-green">Mot de passe</p>
          <div className="flex items-center justify-between gap-2 mt-1">
            <Skeleton className="h-5 w-24 rounded-md bg-gray-100" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-7 w-7 rounded-lg bg-gray-100" />
              <Skeleton className="h-8 w-8 rounded-lg bg-gray-100" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ExchangeCardSkeleton() {
  return (
    <div className="flex flex-col rounded-2xl border border-gray-200 bg-white overflow-hidden">
      <div className="flex items-start justify-between px-5 pt-5 pb-3">
        <div className="space-y-2">
          <Skeleton className="h-7 w-16 bg-gray-100" />
          <Skeleton className="h-3 w-36 bg-gray-100" />
        </div>
        <Skeleton className="h-2.5 w-2.5 rounded-full bg-gray-200" />
      </div>
      <div className="mx-4 border-t border-gray-100" />
      <div className="px-1 py-2">
        <div className="flex items-center justify-between px-4 py-3 mx-1 mt-2 mb-1 rounded-xl bg-gray-50/50">
          <div className="flex items-center gap-2">
            <Skeleton className="h-3.5 w-3.5 rounded-sm bg-gray-200" />
            <Skeleton className="h-3 w-20 bg-gray-200" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="h-3 w-10 bg-gray-200" />
            <Skeleton className="h-5 w-9 rounded-full bg-gray-200" />
          </div>
        </div>
        <div className="flex items-center justify-between px-4 py-3 mx-1 mb-2 rounded-xl bg-gray-50/50">
          <div className="flex items-center gap-2">
            <Skeleton className="h-3.5 w-3.5 rounded-sm bg-gray-200" />
            <Skeleton className="h-3 w-12 bg-gray-200" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-3 w-24 bg-gray-200" />
          </div>
        </div>
      </div>
    </div>
  );
}
