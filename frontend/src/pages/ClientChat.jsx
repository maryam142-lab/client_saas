import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import PageHeader from '../components/PageHeader';
import { fetchMessages, fetchProjects } from '../api/api';

const getSocketUrl = () => {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';
  return baseUrl.replace(/\/api$/, '');
};

function ClientChat() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [error, setError] = useState('');
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    async function loadProjects() {
      try {
        const payload = await fetchProjects();
        setProjects(payload);
        setSelectedProject(payload[0]?._id || payload[0]?.id || '');
      } catch (err) {
        setError('Unable to load projects for chat.');
      }
    }

    loadProjects();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const socketUrl = getSocketUrl();
    const socketClient = io(socketUrl, {
      auth: { token },
      transports: ['websocket'],
    });

    socketClient.on('connect_error', (err) => setError(err.message || 'Socket connection failed'));
    socketClient.on('error', (message) => setError(message));

    setSocket(socketClient);

    return () => {
      socketClient.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!socket || !selectedProject) {
      return;
    }

    socket.emit('joinProject', selectedProject);

    const handleLoadMessages = (loadedMessages) => setMessages(loadedMessages);
    const handleReceiveMessage = (message) => {
      setMessages((current) => [...current, message]);
    };

    socket.on('loadMessages', handleLoadMessages);
    socket.on('receiveMessage', handleReceiveMessage);

    return () => {
      socket.off('loadMessages', handleLoadMessages);
      socket.off('receiveMessage', handleReceiveMessage);
      socket.emit('leaveProject', selectedProject);
    };
  }, [socket, selectedProject]);

  useEffect(() => {
    if (!selectedProject) return;
    async function loadMessages() {
      try {
        const payload = await fetchMessages(selectedProject);
        setMessages(payload);
      } catch (err) {
        setError('Unable to load chat messages.');
      }
    }

    loadMessages();
  }, [selectedProject]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!messageText.trim() && !attachment) {
      return;
    }

    if (!socket || !selectedProject) {
      setError('Chat connection not ready.');
      return;
    }

    const payload = {
      projectId: selectedProject,
      message: messageText.trim() || '(attachment)',
      attachments: attachment
        ? [
            {
              filename: attachment.name,
              mimetype: attachment.type,
            },
          ]
        : [],
    };

    socket.emit('sendMessage', payload);
    setMessageText('');
    setAttachment(null);
  };

  return (
    <div className="space-y-8">
      <PageHeader title="Chat" description="Communicate with your freelancer in real time." />

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Project</span>
            <select
              value={selectedProject}
              onChange={(event) => setSelectedProject(event.target.value)}
              className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
            >
              {projects.map((project) => (
                <option key={project._id || project.id} value={project._id || project.id}>
                  {project.title || project.name || 'Untitled'}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Attachment</span>
            <input
              type="file"
              onChange={(event) => setAttachment(event.target.files?.[0] || null)}
              className="mt-2 w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </label>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <textarea
            value={messageText}
            onChange={(event) => setMessageText(event.target.value)}
            rows="4"
            placeholder="Write your message..."
            className="w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-slate-900 dark:text-slate-100 focus:border-slate-500 focus:outline-none"
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              className="rounded-3xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Send message
            </button>
            {attachment ? <span className="text-sm text-slate-500 dark:text-slate-400">Attached: {attachment.name}</span> : null}
          </div>
          {error ? <div className="rounded-3xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div> : null}
        </form>
      </section>

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Messages</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">Realtime chat feed</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Updates automatically as messages arrive.</p>
        </div>

        {messages.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-16 text-center text-slate-500 dark:text-slate-400">
            No messages yet for this project.
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div key={msg._id} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                <div className="mb-2 flex items-center justify-between gap-4">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {msg.senderId?.name || msg.user?.name || 'Unknown'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(msg.createdAt).toLocaleString()}</p>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300">{msg.message}</p>
                {msg.attachments?.length ? (
                  <div className="mt-3 space-y-2">
                    {msg.attachments.map((file, index) => (
                      <div key={index} className="rounded-2xl bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-700 dark:text-slate-300 shadow-sm">
                        <p className="font-medium">{file.filename || 'Attachment'}</p>
                        {file.mimetype ? <p className="text-xs text-slate-500 dark:text-slate-400">{file.mimetype}</p> : null}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ClientChat;
