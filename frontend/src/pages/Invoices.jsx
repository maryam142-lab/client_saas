import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import { createInvoice, fetchInvoices, fetchProjects, updateInvoice } from '../api/api';

const statusOptions = ['Unpaid', 'Paid'];

function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    projectId: '',
    amount: '',
    dueDate: '',
    status: 'Unpaid',
  });
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [invoicePayload, projectPayload] = await Promise.all([fetchInvoices(), fetchProjects()]);
      setInvoices(invoicePayload);
      setProjects(projectPayload);
      setError('');
    } catch (err) {
      setError('Unable to load invoices or projects. Please verify the API endpoint or token.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      await createInvoice({
        projectId: form.projectId,
        amount: Number(form.amount),
        dueDate: form.dueDate,
        status: form.status,
      });
      await loadData();
      setForm({ projectId: '', amount: '', dueDate: '', status: 'Unpaid' });
    } catch (err) {
      setError(err.response?.data?.message || 'Invoice creation failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (invoiceId, status) => {
    try {
      await updateInvoice(invoiceId, { status });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Status update failed.');
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader title="Invoices" description="Create invoices and track payment status." />

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-semibold text-slate-900 dark:text-slate-100">Create new invoice</h2>
        <form className="grid gap-4 md:grid-cols-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Project</span>
            <select
              name="projectId"
              value={form.projectId}
              onChange={handleChange}
              required
              className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
            >
              <option value="">Select a project</option>
              {projects.map((project) => (
                <option key={project._id || project.id} value={project._id || project.id}>
                  {project.title || project.name || 'Untitled'}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Amount</span>
            <input
              name="amount"
              type="number"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={handleChange}
              required
              className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Due date</span>
            <input
              name="dueDate"
              type="date"
              value={form.dueDate}
              onChange={handleChange}
              required
              className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Status</span>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <div className="md:col-span-4">
            <button
              type="submit"
              disabled={saving}
              className="rounded-3xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Creating...' : 'Create invoice'}
            </button>
          </div>
        </form>
        {error ? <div className="mt-5 rounded-3xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div> : null}
      </section>

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Invoice list</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">Recent invoices</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Mark invoices paid or unpaid.</p>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-16 text-center text-slate-500 dark:text-slate-400">Loading invoices...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="pb-3">Project</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Due date</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 dark:text-slate-300">
                {invoices.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-500 dark:text-slate-400">
                      No invoices yet. Create your first invoice above.
                    </td>
                  </tr>
                ) : (
                  invoices.map((invoice) => (
                    <tr key={invoice._id}>
                      <td className="py-4 font-medium text-slate-900 dark:text-slate-100">
                        {invoice.project?.title ||
                          invoice.projectId?.title ||
                          invoice.project?.name ||
                          invoice.projectId?.name ||
                          'Unknown project'}
                      </td>
                      <td className="py-4">${Number(invoice.amount).toFixed(2)}</td>
                      <td className="py-4">
                        {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="py-4">
                        <select
                          value={invoice.status}
                          onChange={(e) => handleStatusChange(invoice._id, e.target.value)}
                          className="rounded-lg border border-slate-200 dark:border-slate-800 px-2 py-1 text-xs focus:border-slate-500 focus:outline-none"
                        >
                          {statusOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Invoices;

