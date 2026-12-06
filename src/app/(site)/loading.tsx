export default function SiteLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="relative grid size-20 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-purple/20" />
          <span className="display gold-text relative text-3xl">P</span>
        </div>
        <div>
          <p className="eyebrow">Encendiendo las luces</p>
          <p className="display mt-2 text-2xl text-white/80">Un momento…</p>
        </div>
        <div className="mt-4 grid w-full max-w-3xl grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-2xl border border-white/[0.05] bg-white/[0.02]"
              style={{ animationDelay: `${index * 90}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
