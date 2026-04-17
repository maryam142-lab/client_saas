import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import { fetchInvoices } from '../api/api';

const statusStyles = {
  Paid: 'bg-emerald-100 text-emerald-700',
  Unpaid: 'bg-amber-100 text-amber-700',
};

function ClientInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadInvoices() {
      try {
        setLoading(true);
        const payload = await fetchInvoices();
        setInvoices(payload);
        setError('');
      } catch (err) {
        setError('Unable to load invoices.');
      } finally {
        setLoading(false);
      }
    }

    loadInvoices();
  }, []);

  return (
    <div className="space-y-8">
      <PageHeader title="Invoices" description="Review invoices shared by your freelancer." />

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Invoice list</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">Recent invoices</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Invoices are read-only for clients.</p>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-16 text-center text-slate-500 dark:text-slate-400">
            Loading invoices...
          </div>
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
                      No invoices shared yet.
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
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[invoice.status] || 'bg-slate-100 text-slate-700'}`}>
                          {invoice.status || 'Unpaid'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {error ? <div className="mt-5 rounded-3xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div> : null}
      </section>
    </div>
  );
}

export default ClientInvoices;
