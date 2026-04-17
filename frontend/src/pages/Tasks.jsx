import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import { createTask, deleteTask, fetchProjects, fetchTasks, updateTask } from '../api/api';

const statusColumns = [
  { key: 'To Do', label: 'To Do', color: 'bg-slate-100 dark:bg-slate-900' },
  { key: 'In Progress', label: 'In Progress', color: 'bg-blue-100' },
  { key: 'Done', label: 'Done', color: 'bg-green-100' },
];

function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: task.title,
    description: task.description || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleEditSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      const taskId = task._id || task.id;
      console.log('Updating task:', taskId, editForm);
      const result = await updateTask(taskId, editForm);
      console.log('Update result:', result);
      setIsEditing(false);
      onEdit();
    } catch (err) {
      console.error('Failed to update task:', err);
      setError(err.response?.data?.message || 'Failed to update task');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      const taskId = task._id || task.id;
      console.log('Updating task status:', taskId, { status: newStatus });
      await updateTask(taskId, { status: newStatus });
      onStatusChange();
    } catch (err) {
      console.error('Failed to update task status:', err);
      setError(err.response?.data?.message || 'Failed to update status');
    }
  };

  if (isEditing) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <form onSubmit={handleEditSubmit} className="space-y-3">
          <input
            type="text"
            value={editForm.title}
            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
            required
            disabled={saving}
          />
          <textarea
            value={editForm.description}
            onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
            rows="3"
            placeholder="Task description..."
            disabled={saving}
          />
          {error && <div className="text-sm text-rose-600">{error}</div>}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              disabled={saving}
              className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 dark:bg-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="mb-3">
        <h4 className="font-semibold text-slate-900 dark:text-slate-100">{task.title}</h4>
        {task.description && (
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{task.description}</p>
        )}
      </div>

      <div className="mb-3">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Project: {task.project?.title || task.projectId?.title || task.project?.name || task.projectId?.name || 'Unknown'}
        </p>
      </div>

      <div className="flex items-center justify-between">
        <select
          value={task.status}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-slate-800 px-2 py-1 text-xs focus:border-slate-500 focus:outline-none"
        >
          {statusColumns.map((column) => (
            <option key={column.key} value={column.key}>
              {column.label}
            </option>
          ))}
        </select>

        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="rounded-lg border border-slate-200 dark:border-slate-800 p-1 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 dark:bg-slate-950"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="rounded-lg border border-rose-200 p-1 text-rose-600 hover:bg-rose-50"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', description: '', projectId: '' });
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [taskPayload, projectPayload] = await Promise.all([fetchTasks(), fetchProjects()]);
      setTasks(taskPayload);
      setProjects(projectPayload);
      setError('');
    } catch (err) {
      setError('Unable to load tasks or projects. Please verify the API endpoint or token.');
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
      await createTask({
        title: form.title,
        description: form.description,
        projectId: form.projectId,
      });
      await loadData();
      setForm({ title: '', description: '', projectId: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Task creation failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await deleteTask(task.id || task._id);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.');
    }
  };

  const tasksByStatus = statusColumns.reduce((acc, column) => {
    acc[column.key] = tasks.filter((task) => task.status === column.key);
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      <PageHeader title="Tasks" description="Manage your tasks with a Kanban board." />

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-semibold text-slate-900 dark:text-slate-100">Create new task</h2>
        <form className="grid gap-4 md:grid-cols-3" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Task title</span>
            <input
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              required
              className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </label>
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
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</span>
            <input
              name="description"
              type="text"
              value={form.description}
              onChange={handleChange}
              className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </label>
          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-3xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Creatingâ€¦' : 'Create task'}
            </button>
          </div>
        </form>
        {error ? <div className="mt-5 rounded-3xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div> : null}
      </section>

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Kanban board</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">Task management</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Drag tasks between columns to update status.</p>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-16 text-center text-slate-500 dark:text-slate-400">Loading tasks...</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {statusColumns.map((column) => (
              <div key={column.key} className={`rounded-2xl p-4 ${column.color}`}>
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100">{column.label}</h4>
                  <span className="rounded-full bg-slate-200 px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {tasksByStatus[column.key].length}
                  </span>
                </div>
                <div className="space-y-3">
                  {tasksByStatus[column.key].length === 0 ? (
                    <div className="rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                      No tasks in {column.label.toLowerCase()}
                    </div>
                  ) : (
                    tasksByStatus[column.key].map((task) => (
                      <TaskCard
                        key={task._id || task.id}
                        task={task}
                        onEdit={loadData}
                        onDelete={handleDelete}
                        onStatusChange={loadData}
                      />
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Tasks;

