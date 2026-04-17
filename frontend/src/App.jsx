import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import Sidebar from './components/Sidebar';
import ClientSidebar from './components/ClientSidebar';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Projects from './pages/Projects';
import Tasks from './pages/Tasks';
import Invoices from './pages/Invoices';
import Chat from './pages/Chat';
import ProposalGenerator from './pages/ProposalGenerator';
import ClientProjects from './pages/ClientProjects';
import ClientFiles from './pages/ClientFiles';
import ClientChat from './pages/ClientChat';
import ClientInvoices from './pages/ClientInvoices';
import ClientProposals from './pages/ClientProposals';
import Login from './pages/Login';
import Register from './pages/Register';

function AuthLayout({ children }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <button
        type="button"
        onClick={toggleTheme}
        className="absolute right-6 top-6 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-700 dark:text-slate-200 transition hover:-translate-y-0.5"
      >
        {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
      </button>
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 p-8 shadow-card border border-slate-200 dark:border-slate-800">
        {children}
      </div>
    </div>
  );
}

function ProtectedPage({ children, allowRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 text-slate-500 dark:text-slate-400">
        Loading authenticated session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowRoles && !allowRoles.includes(user.role)) {
    const fallback = user.role === 'client' ? '/client' : '/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return children;
}

function AppShell() {
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-4 sm:px-6 md:hidden">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm"
        >
          Menu
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-700 dark:text-slate-200 transition hover:-translate-y-0.5"
        >
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
      </div>

      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-6 px-4 pb-10 sm:px-6 lg:px-8">
        <Sidebar />
        <main className="flex-1 rounded-3xl bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-5 shadow-card backdrop-blur sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      {sidebarOpen ? (
        <div className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm md:hidden">
          <div className="absolute inset-y-0 left-0 w-[85%] max-w-xs">
            <Sidebar onClose={() => setSidebarOpen(false)} showClose />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ClientShell() {
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-4 sm:px-6 md:hidden">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm"
        >
          Menu
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-700 dark:text-slate-200 transition hover:-translate-y-0.5"
        >
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
      </div>

      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-6 px-4 pb-10 sm:px-6 lg:px-8">
        <ClientSidebar />
        <main className="flex-1 rounded-3xl bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-5 shadow-card backdrop-blur sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      {sidebarOpen ? (
        <div className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm md:hidden">
          <div className="absolute inset-y-0 left-0 w-[85%] max-w-xs">
            <ClientSidebar onClose={() => setSidebarOpen(false)} showClose />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 text-slate-900 dark:text-slate-100">
            <Routes>
              <Route path="/login" element={<AuthLayout><Login /></AuthLayout>} />
              <Route path="/register" element={<AuthLayout><Register /></AuthLayout>} />
              <Route
                path="/"
                element={
                  <ProtectedPage allowRoles={['admin']}>
                    <AppShell />
                  </ProtectedPage>
                }
              >
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="clients" element={<Clients />} />
                <Route path="projects" element={<Projects />} />
                <Route path="tasks" element={<Tasks />} />
                <Route path="invoices" element={<Invoices />} />
                <Route path="chat" element={<Chat />} />
                <Route path="proposal-generator" element={<ProposalGenerator />} />
              </Route>
              <Route
                path="/client"
                element={
                  <ProtectedPage allowRoles={['client']}>
                    <ClientShell />
                  </ProtectedPage>
                }
              >
                <Route index element={<Navigate to="projects" replace />} />
                <Route path="projects" element={<ClientProjects />} />
                <Route path="files" element={<ClientFiles />} />
                <Route path="chat" element={<ClientChat />} />
                <Route path="invoices" element={<ClientInvoices />} />
                <Route path="proposals" element={<ClientProposals />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;







