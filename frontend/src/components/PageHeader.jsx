function PageHeader({ title, description, actionLabel, actionOnClick }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Overview</p>
        <h2 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
        {description ? <p className="mt-2 text-slate-500 dark:text-slate-400">{description}</p> : null}
      </div>
      {actionLabel ? (
        <button
          type="button"
          onClick={actionOnClick}
          className="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export default PageHeader;

