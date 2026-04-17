import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import CardGrid from '../components/CardGrid';
import EntityTable from '../components/EntityTable';
import { fetchClients, fetchProjects, fetchTasks, fetchInvoices } from '../api/api';

const columns = [
  { key: 'name', label: 'Project' },
  { key: 'client', label: 'Client', render: (project) => project.client?.name || 'â€”' },
  { key: 'status', label: 'Status' },
  { key: 'deadline', label: 'Deadline' },
];

function Dashboard() {
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [clientRes, projectRes, taskRes, invoiceRes] = await Promise.all([
          fetchClients(),
          fetchProjects(),
          fetchTasks(),
          fetchInvoices(),
        ]);
        setClients(clientRes);
        setProjects(projectRes);
        setTasks(taskRes);
        setInvoices(invoiceRes);
        setError('');
      } catch (err) {
        setError('Unable to fetch dashboard data. Check your API connection or login status.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const activeProjects = projects.filter((project) => project.status !== 'Completed').length;
  const revenuePaid = invoices
    .filter((invoice) => invoice.status === 'Paid')
    .reduce((sum, invoice) => sum + Number(invoice.amount || 0), 0);
  const revenueOutstanding = invoices
    .filter((invoice) => invoice.status === 'Unpaid')
    .reduce((sum, invoice) => sum + Number(invoice.amount || 0), 0);

  const stats = [
    { label: 'Clients', value: clients.length, description: 'Total client accounts' },
    { label: 'Active Projects', value: activeProjects, description: 'Projects in motion' },
    {
      label: 'Revenue',
      value: `$${revenuePaid.toFixed(2)}`,
      description: `$${revenueOutstanding.toFixed(2)} outstanding`,
    },
    { label: 'Completed Tasks', value: tasks.filter((task) => task.status === 'Done').length, description: 'Finished items' },
  ];

  const recentActivity = [
    ...projects
      .filter((project) => project.createdAt)
      .map((project) => ({
        id: `project-${project._id}`,
        title: project.name,
        subtitle: `Project created â€¢ ${project.client?.name || 'Unknown client'}`,
        date: new Date(project.createdAt),
      })),
    ...tasks
      .filter((task) => task.createdAt)
      .map((task) => ({
        id: `task-${task._id}`,
        title: task.title,
        subtitle: `Task ${task.status?.toLowerCase() || 'updated'} â€¢ ${task.project?.name || 'Unknown project'}`,
        date: new Date(task.createdAt),
      })),
    ...invoices
      .filter((invoice) => invoice.createdAt)
      .map((invoice) => ({
        id: `invoice-${invoice._id}`,
        title: `${invoice.status === 'Paid' ? 'Paid' : 'Invoice'} â€¢ $${Number(invoice.amount || 0).toFixed(2)}`,
        subtitle: invoice.project?.name || 'Unknown project',
        date: new Date(invoice.createdAt),
      })),
  ]
    .sort((a, b) => b.date - a.date)
    .slice(0, 6);

  return (
    <div className="space-y-8">
      <PageHeader title="Dashboard" description="A clean overview of your SaaS operations." />

      <div className="space-y-6">
        <CardGrid stats={stats} />

        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Recent activity</p>
              <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">Latest updates</h3>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">This view updates from your live API.</p>
          </div>
          {loading ? (
            <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-16 text-center text-slate-500 dark:text-slate-400">Loading dashboard data...</div>
          ) : error ? (
            <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{error}</div>
          ) : (
            <div className="space-y-4">
              {recentActivity.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-10 text-center text-slate-500 dark:text-slate-400">
                  No activity yet.
                </div>
              ) : (
                recentActivity.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{item.title}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-300">{item.subtitle}</p>
                    </div>
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                      {item.date.toLocaleDateString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Projects</p>
              <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">Active project list</h3>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Keep an eye on ongoing client work.</p>
          </div>
          {loading ? (
            <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-16 text-center text-slate-500 dark:text-slate-400">Loading projects...</div>
          ) : error ? (
            <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{error}</div>
          ) : (
            <EntityTable
              columns={columns}
              rows={projects
                .filter((project) => project.status !== 'Completed')
                .slice(0, 6)
                .map((project) => ({
                  ...project,
                  client: project.client || { name: 'Unknown' },
                  deadline: project.deadline ? new Date(project.deadline).toLocaleDateString() : 'TBD',
                }))}
              emptyLabel="No active projects available yet."
            />
          )}
        </section>

        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Task overview</p>
              <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">Kanban board summary</h3>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Tasks organized by status.</p>
          </div>
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 animate-pulse">
                  <div className="h-4 bg-slate-200 rounded mb-2"></div>
                  <div className="h-8 bg-slate-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 p-6">
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">To Do</h4>
                <p className="text-2xl font-bold text-slate-700 dark:text-slate-300">{tasks.filter(task => task.status === 'To Do').length}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">tasks pending</p>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-blue-900 bg-blue-100 dark:bg-blue-950/60 p-6">
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">In Progress</h4>
                <p className="text-2xl font-bold text-slate-700 dark:text-slate-300">{tasks.filter(task => task.status === 'In Progress').length}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">tasks active</p>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-emerald-900 bg-green-100 dark:bg-emerald-950/60 p-6">
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">Done</h4>
                <p className="text-2xl font-bold text-slate-700 dark:text-slate-300">{tasks.filter(task => task.status === 'Done').length}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">tasks completed</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Dashboard;

