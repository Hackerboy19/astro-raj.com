export default function Loading() {
  return (
    <div className="container-x py-20" role="status" aria-label="Loading">
      <div className="h-4 w-32 animate-pulse rounded-full bg-sand" />
      <div className="mt-5 h-14 w-2/3 animate-pulse rounded-2xl bg-sand" />
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-72 animate-pulse rounded-2xl bg-sand/70" />
        ))}
      </div>
    </div>
  );
}
