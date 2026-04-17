import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import { generateProposal } from '../api/api';

function ProposalGenerator() {
  const [form, setForm] = useState({
    projectTitle: '',
    description: '',
    budget: '',
    timeline: '',
  });
  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setProposal(null);

    try {
      const result = await generateProposal(form);
      setProposal(result);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to generate proposal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="AI Proposal Generator"
        description="Generate a professional project proposal with milestones, pricing, and timeline details."
      />

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-semibold text-slate-900 dark:text-slate-100">Generate new proposal</h2>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Project title</span>
            <input
              name="projectTitle"
              type="text"
              value={form.projectTitle}
              onChange={handleChange}
              required
              className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</span>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={5}
              className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Budget</span>
              <input
                name="budget"
                type="text"
                value={form.budget}
                onChange={handleChange}
                placeholder="$5,000"
                required
                className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Timeline</span>
              <input
                name="timeline"
                type="text"
                value={form.timeline}
                onChange={handleChange}
                placeholder="6 weeks"
                required
                className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-3xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Generatingâ€¦' : 'Generate proposal'}
          </button>
        </form>

        {error ? (
          <div className="mt-5 rounded-3xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
        ) : null}
      </section>

      {proposal ? (
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-semibold text-slate-900 dark:text-slate-100">Proposal result</h2>
          <div className="space-y-6">
            <div className="prose max-w-none text-slate-700 dark:text-slate-300">
              <p>{proposal.proposal}</p>
            </div>

            {proposal.milestones?.length ? (
              <div>
                <h3 className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-100">Milestones</h3>
                <div className="space-y-4">
                  {proposal.milestones.map((milestone, index) => (
                    <div key={index} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{milestone.name}</h4>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{milestone.description}</p>
                      <p className="mt-2 text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Duration: {milestone.duration}</p>
                      {milestone.deliverables?.length ? (
                        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
                          {milestone.deliverables.map((deliverable, index2) => (
                            <li key={index2}>{deliverable}</li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {proposal.pricing ? (
              <div>
                <h3 className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-100">Pricing breakdown</h3>
                <div className="space-y-4">
                  <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                    <p className="text-sm text-slate-600 dark:text-slate-300">Total budget: <span className="font-semibold text-slate-900 dark:text-slate-100">{proposal.pricing.total}</span></p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Payment terms: {proposal.pricing.paymentTerms}</p>
                  </div>

                  {proposal.pricing.breakdown?.length ? (
                    <div className="grid gap-4 md:grid-cols-2">
                      {proposal.pricing.breakdown.map((item, index2) => (
                        <div key={index2} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                          <p className="font-semibold text-slate-900 dark:text-slate-100">{item.item}</p>
                          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.amount}</p>
                          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.description}</p>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default ProposalGenerator;

