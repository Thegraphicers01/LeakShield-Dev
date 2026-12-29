const Block = ({ className }: { className: string }) => (
  <div className={`rounded-md bg-slate-200 motion-safe:animate-pulse dark:bg-slate-800 ${className}`} />
);

const card = "rounded-xl border border-slate-200 p-5 dark:border-slate-800";

export default function LayoutSkeleton({ variant }: { variant: "auth" | "console" }) {
  if (variant === "auth") {
    return (
      <div role="status" aria-label="Loading sign in" className="grid min-h-screen place-items-center p-4">
        <div className={`${card} w-full max-w-sm space-y-4 p-8`}>
          <Block className="mx-auto h-10 w-10 rounded-full" />
          <Block className="mx-auto h-6 w-40" />
          <Block className="h-10 w-full" />
          <Block className="h-10 w-full" />
          <Block className="h-10 w-full" />
          <Block className="mx-auto h-3 w-48" />
        </div>
      </div>
    );
  }

  return (
    <div role="status" aria-label="Loading console" className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between p-4">
        <div className="space-y-1.5">
          {[0, 1, 2].map((i) => <Block key={i} className="h-0.5 w-6" />)}
        </div>
        <Block className="h-9 w-9 rounded-full" />
      </header>
      <main className="grid flex-1 gap-6 p-4 lg:grid-cols-[1fr_20rem]">
        <div className="flex items-center justify-center">
          <Block className="h-14 w-full max-w-2xl rounded-full" />
        </div>
        <aside className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`${card} space-y-3`}>
              <Block className="h-4 w-24" />
              <Block className="h-20 w-full" />
            </div>
          ))}
        </aside>
      </main>
    </div>
  );
}
