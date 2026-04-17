function CardGrid({ stats }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((item) => (
        <article key={item.label} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
          <p className="mt-4 text-3xl font-semibold text-slate-900 dark:text-slate-100">{item.value}</p>
          {item.description ? <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{item.description}</p> : null}
        </article>
      ))}
    </div>
  );
}

export default CardGrid;

