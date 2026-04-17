import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import EntityTable from '../components/EntityTable';
import { fetchProjects } from '../api/api';

const statusStyles = {
  Pending: 'bg-amber-100 text-amber-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Completed: 'bg-emerald-100 text-emerald-700',
};

function ClientProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProjects() {
      try {
        setLoading(true);
        const payload = await fetchProjects();
        setProjects(payload);
        setError('');
      } catch (err) {
        setError('Unable to load projects. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, []);

  const rows = projects.map((project) => ({
    ...project,
    id: project._id || project.id,
    name: project.title || project.name || 'Untitled',
    descriptionDisplay: project.description || 'â€”',
  }));

  const columns = [
    { key: 'name', label: 'Project' },
    {
      key: 'status',
      label: 'Status',
      render: (project) => (
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[project.status] || 'bg-slate-100 text-slate-700'}`}>
          {project.status || 'Pending'}
        </span>
      ),
    },
    { key: 'descriptionDisplay', label: 'Notes' },
  ];

  return (
    <div className="space-y-8">
      <PageHeader title="Projects" description="View your active projects and their current status." />

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Assigned work</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">Your projects</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Statuses update as work progresses.</p>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-16 text-center text-slate-500 dark:text-slate-400">
            Loading projects...
          </div>
        ) : (
          <EntityTable columns={columns} rows={rows} emptyLabel="No projects have been shared yet." />
        )}
        {error ? <div className="mt-5 rounded-3xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div> : null}
      </section>
    </div>
  );
}

export default ClientProjects;
