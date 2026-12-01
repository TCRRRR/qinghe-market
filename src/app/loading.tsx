export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-5 py-10">
      <div className="h-4 w-40 rounded-full bg-line/80" />
      <div className="mt-6 h-12 w-2/3 rounded-2xl bg-line/60" />
      <div className="mt-3 h-4 w-1/2 rounded-full bg-line/50" />
      <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="surface rounded-[1.7rem] p-2.5">
            <div className="aspect-[4/3] rounded-[1.4rem] bg-line/50" />
            <div className="mt-4 h-4 w-4/5 rounded-full bg-line/60" />
            <div className="mt-2 h-4 w-1/2 rounded-full bg-line/50" />
            <div className="mt-4 h-3 w-2/3 rounded-full bg-line/40" />
          </div>
        ))}
      </div>
    </div>
  );
}
