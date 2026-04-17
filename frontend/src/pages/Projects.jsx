import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import EntityTable from '../components/EntityTable';
import {
  createProject,
  deleteProject,
  fetchClients,
  fetchProjects,
  fetchProjectFiles,
  updateProject,
  uploadProjectFile,
} from '../api/api';

const statusOptions = ['Pending', 'In Progress', 'Completed'];

function Projects() {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', description: '', status: 'Pending', clientId: '' });
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [fileProjectId, setFileProjectId] = useState('');
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileUploading, setFileUploading] = useState(false);
  const [fileError, setFileError] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [projectPayload, clientPayload] = await Promise.all([fetchProjects(), fetchClients()]);
      setProjects(projectPayload);
      setClients(clientPayload);
      setError('');
    } catch (err) {
      setError('Unable to load projects or clients. Please verify the API endpoint or token.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const loadFiles = async () => {
      if (!fileProjectId) {
        setFiles([]);
        return;
      }
      try {
        const payload = await fetchProjectFiles(fileProjectId);
        setFiles(payload);
        setFileError('');
      } catch (err) {
        setFileError(err.response?.data?.message || 'Unable to load files.');
      }
    };
    loadFiles();
  }, [fileProjectId]);

  const resetForm = () => {
    setForm({ name: '', description: '', status: 'Pending', clientId: clients[0]?._id || '' });
    setEditId(null);
  };

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      name: form.name,
      description: form.description,
      status: form.status,
      clientId: form.clientId,
    };

    try {
      if (editId) {
        await updateProject(editId, payload);
      } else {
        await createProject(payload);
      }
      await loadData();
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Project save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (project) => {
    setEditId(project.id || project._id);
    setForm({
      name: project.title || project.name || '',
      description: project.description || '',
      status: project.status || 'Pending',
      clientId: project.clientId?._id || project.clientId || project.client?._id || project.client?.id || '',
    });
  };

  const handleDelete = async (project) => {
    if (!window.confirm(`Delete project ${project.name}?`)) return;
    setSaving(true);
    try {
      await deleteProject(project.id || project._id);
      await loadData();
      if (editId === (project.id || project._id)) resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (event) => {
    event.preventDefault();
    if (!fileProjectId || !selectedFile) {
      setFileError('Select a project and file to upload.');
      return;
    }

    setFileUploading(true);
    setFileError('');

    try {
      await uploadProjectFile(fileProjectId, selectedFile);
      const payload = await fetchProjectFiles(fileProjectId);
      setFiles(payload);
      setSelectedFile(null);
    } catch (err) {
      setFileError(err.response?.data?.message || 'Upload failed.');
    } finally {
      setFileUploading(false);
    }
  };

  const rows = projects.map((project) => ({
    ...project,
    id: project._id || project.id,
    name: project.title || project.name || 'Untitled',
    clientDisplay:
      project.client?.name ||
      project.clientId?.name ||
      clients.find((client) => (client._id || client.id) === (project.clientId || project.client?.id || project.client?._id))?.name ||
      'Unassigned',
    descriptionDisplay: project.description || 'â€”',
  }));

  const getProjectName = (projectId) => {
    const match = projects.find((project) => (project._id || project.id) === projectId);
    return match?.title || match?.name || 'Untitled';
  };

  const columns = [
    { key: 'name', label: 'Project' },
    { key: 'clientDisplay', label: 'Client' },
    { key: 'status', label: 'Status' },
    {
      key: 'actions',
      label: 'Actions',
      render: (project) => (
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-900"
            onClick={() => handleEdit(project)}
          >
            Edit
          </button>
          <button
            type="button"
            className="rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100"
            onClick={() => handleDelete(project)}
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader title="Projects" description="Create projects, assign clients, and track status." />

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-semibold text-slate-900 dark:text-slate-100">{editId ? 'Edit project' : 'Create project'}</h2>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Project name</span>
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
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Client</span>
              <select
                name="clientId"
                value={form.clientId}
                onChange={handleChange}
                required
                className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
              >
                <option value="">Select a client</option>
                {clients.map((client) => (
                  <option key={client._id} value={client._id}>
                    {client.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Status</span>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
            <label className="block md:col-span-1">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</span>
              <input
                name="description"
                type="text"
                value={form.description}
                onChange={handleChange}
                className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
              />
            </label>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              disabled={saving}
              className="rounded-3xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Savingâ€¦' : editId ? 'Update project' : 'Create project'}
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
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Project list</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">All projects</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Assign projects to clients and monitor progress.</p>
        </div>
        {loading ? (
          <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-16 text-center text-slate-500 dark:text-slate-400">Loading projects...</div>
        ) : (
          <EntityTable columns={columns} rows={rows} emptyLabel="No projects to display." />
        )}
      </section>

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Project files</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">Upload and attach files</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Store assets securely in Cloudinary.</p>
        </div>

        <form onSubmit={handleFileUpload} className="grid gap-4 md:grid-cols-3">
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Project</span>
            <select
              value={fileProjectId}
              onChange={(event) => setFileProjectId(event.target.value)}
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
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">File</span>
            <input
              type="file"
              onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
              className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-700 dark:text-slate-300 focus:border-slate-500 focus:outline-none"
            />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={fileUploading}
              className="w-full rounded-3xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {fileUploading ? 'Uploading...' : 'Upload file'}
            </button>
          </div>
        </form>

        {fileError ? <div className="mt-5 rounded-3xl bg-rose-50 p-4 text-sm text-rose-700">{fileError}</div> : null}

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              <tr>
                <th className="pb-3">Project</th>
                <th className="pb-3">File</th>
                <th className="pb-3">Size</th>
                <th className="pb-3">Uploaded</th>
                <th className="pb-3">Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 dark:text-slate-300">
              {files.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    {fileProjectId ? 'No files attached yet.' : 'Select a project to view files.'}
                  </td>
                </tr>
              ) : (
                files.map((file) => (
                  <tr key={file._id}>
                    <td className="py-4">{getProjectName(file.project)}</td>
                    <td className="py-4 font-medium text-slate-900 dark:text-slate-100">{file.originalName}</td>
                    <td className="py-4">{(file.size / 1024).toFixed(1)} KB</td>
                    <td className="py-4">{new Date(file.createdAt).toLocaleDateString()}</td>
                    <td className="py-4">
                      {file.url ? (
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-900"
                        >
                          Open
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">No public link</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Projects;

