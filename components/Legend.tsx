export function Legend() {
  return (
    <div className="rounded-xl border border-nirbhaya-border bg-nirbhaya-surface/95 p-3 shadow-lg backdrop-blur-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        Risk zones
      </p>
      <ul className="mt-2 space-y-2 text-sm">
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
          <span className="text-slate-300">Low</span>
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(234,179,8,0.5)]" />
          <span className="text-slate-300">Medium</span>
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.55)]" />
          <span className="text-slate-300">High</span>
        </li>
      </ul>
      <p className="mt-3 border-t border-nirbhaya-border pt-2 text-[11px] leading-relaxed text-nirbhaya-muted">
        Score ≈ reports × avg severity per area. Not a guarantee — stay aware.
      </p>
    </div>
  );
}
