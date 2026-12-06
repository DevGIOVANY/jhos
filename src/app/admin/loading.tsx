export default function AdminLoading() {
  return (
    <div className="space-y-4">
      <div className="h-9 w-56 animate-pulse rounded-lg bg-white/[0.05]" />
      <div className="h-4 w-80 max-w-full animate-pulse rounded bg-white/[0.03]" />
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-2xl border border-white/[0.05] bg-white/[0.02]" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl border border-white/[0.05] bg-white/[0.02]" />
    </div>
  );
}
