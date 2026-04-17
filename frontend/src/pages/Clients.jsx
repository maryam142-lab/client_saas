import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import EntityTable from '../components/EntityTable';
import { createClient, deleteClient, fetchClients, updateClient } from '../api/api';


function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '' });
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadClients = async () => {
    try {
      setLoading(true);
      const payload = await fetchClients();
      setClients(payload);
      setError('');
    } catch (err) {
      setError('Unable to load clients. Please verify the API endpoint or token.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClients();
  }, []);

  const resetForm = () => {
    setForm({ name: '', email: '', phone: '', company: '' });
    setEditId(null);
  };

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      if (editId) {
        await updateClient(editId, form);
      } else {
        await createClient(form);
      }
      await loadClients();
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Client save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (client) => {
    setEditId(client.id || client._id);
    setForm({
      name: client.name,
      email: client.email,
      phone: client.phone || '',
      company: client.company || '',
    });
  };

  const handleDelete = async (client) => {
    if (!window.confirm(`Delete client ${client.name}?`)) return;
    setSaving(true);
    try {
      await deleteClient(client.id || client._id);
      await loadClients();
      if (editId === (client.id || client._id)) resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.');
    } finally {
      setSaving(false);
    }
  };

  const rows = clients.map((client) => ({
    ...client,
    id: client._id || client.id,
    companyDisplay: client.company || 'â€”',
    emailDisplay: client.email || 'â€”',
    phoneDisplay: client.phone || 'â€”',
    assignmentDisplay: client.userId ? 'Assigned' : 'Unassigned',
  }));

  const columns = [
    { key: 'name', label: 'Client' },
    { key: 'companyDisplay', label: 'Company' },
    { key: 'emailDisplay', label: 'Email' },
    { key: 'phoneDisplay', label: 'Phone' },
    {
      key: 'assignmentDisplay',
      label: 'Assignment',
      render: (client) => (
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${client.userId ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
          {client.userId ? 'Assigned' : 'Unassigned'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (client) => (
        <div className="flex gap-2">
          {!client.userId ? (
            <button
              type="button"
              className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100"
              onClick={() => handleAssign(client)}
            >
              Assign to me
            </button>
          ) : null}
          <button
            type="button"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-900"
            onClick={() => handleEdit(client)}
          >
            Edit
          </button>
          <button
            type="button"
            className="rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100"
            onClick={() => handleDelete(client)}
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  const handleAssign = async (client) => {
    setSaving(true);
    setError('');
    try {
      await updateClient(client.id || client._id, { assignToMe: true });
      await loadClients();
    } catch (err) {
      setError(err.response?.data?.message || 'Assignment failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader title="Clients" description="Track your client relationships and contact details." />

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-semibold text-slate-900 dark:text-slate-100">{editId ? 'Edit client' : 'Add new client'}</h2>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Name</span>
            <input
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              required
              className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Email</span>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Company</span>
            <input
              name="company"
              type="text"
              value={form.company}
              onChange={handleChange}
              className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Phone</span>
            <input
              name="phone"
              type="text"
              value={form.phone}
              onChange={handleChange}
              className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </label>
          <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              disabled={saving}
              className="rounded-3xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Savingâ€¦' : editId ? 'Update client' : 'Create client'}
            </button>
            {editId ? (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 dark:bg-slate-950"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>
        {error ? <div className="mt-5 rounded-3xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div> : null}
      </section>

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Client list</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">All clients</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Add and manage your customer base.</p>
        </div>
        {loading ? (
          <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-16 text-center text-slate-500 dark:text-slate-400">Loading clients...</div>
        ) : (
          <EntityTable columns={columns} rows={rows} emptyLabel="No clients found." />
        )}
      </section>
    </div>
  );
}

export default Clients;

