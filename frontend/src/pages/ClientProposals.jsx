import PageHeader from '../components/PageHeader';

function ClientProposals() {
  return (
    <div className="space-y-8">
      <PageHeader title="Proposals" description="Read proposals shared by your freelancer." />

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Proposal library</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">Shared proposals</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Proposals are read-only for clients.</p>
        </div>

        <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-12 text-center text-slate-500 dark:text-slate-400">
          No proposals have been shared yet. Once your freelancer publishes a proposal, it will appear here.
        </div>
      </section>
    </div>
  );
}

export default ClientProposals;
