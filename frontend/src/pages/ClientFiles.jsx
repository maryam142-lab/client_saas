import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import { fetchProjectFiles, fetchProjects } from '../api/api';

function ClientFiles() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fileLoading, setFileLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProjects() {
      try {
        setLoading(true);
        const payload = await fetchProjects();
        setProjects(payload);
        setSelectedProject(payload[0]?._id || payload[0]?.id || '');
        setError('');
      } catch (err) {
        setError('Unable to load projects. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, []);

  useEffect(() => {
    async function loadFiles() {
      if (!selectedProject) {
        setFiles([]);
        return;
      }
      try {
        setFileLoading(true);
        const payload = await fetchProjectFiles(selectedProject);
        setFiles(payload);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load files.');
      } finally {
        setFileLoading(false);
      }
    }

    loadFiles();
  }, [selectedProject]);

  return (
    <div className="space-y-8">
      <PageHeader title="Files" description="Download files and assets shared by your freelancer." />

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Shared files</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">Project files</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Select a project to view downloads.</p>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-12 text-center text-slate-500 dark:text-slate-400">
            Loading projects...
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            <label className="block md:col-span-1">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Project</span>
              <select
                value={selectedProject}
                onChange={(event) => setSelectedProject(event.target.value)}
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
            <div className="md:col-span-2 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-sm text-slate-500 dark:text-slate-400">
              Files remain read-only and are provided by your freelancer.
            </div>
          </div>
        )}

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              <tr>
                <th className="pb-3">File</th>
                <th className="pb-3">Size</th>
                <th className="pb-3">Uploaded</th>
                <th className="pb-3">Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 dark:text-slate-300">
              {fileLoading ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    Loading files...
                  </td>
                </tr>
              ) : files.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    {selectedProject ? 'No files shared yet.' : 'Select a project to view files.'}
                  </td>
                </tr>
              ) : (
                files.map((file) => (
                  <tr key={file._id}>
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

        {error ? <div className="mt-5 rounded-3xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div> : null}
      </section>
    </div>
  );
}

export default ClientFiles;
