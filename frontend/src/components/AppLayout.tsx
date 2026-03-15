import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const AppLayout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = (): void => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen px-4 py-6 sm:px-8 sm:py-8">
      <header className="mx-auto mb-6 flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/80 bg-white/80 px-5 py-4 shadow-panel backdrop-blur">
        <div>
          <p className="font-display text-xl font-bold text-ink">HireLane</p>
          <p className="text-xs text-muted">Employer dashboard</p>
          <p className="mt-1 text-xs text-muted">Flow: Post a job, share the public link, review applications.</p>
        </div>

        <nav className="flex flex-wrap items-center justify-end gap-2">
          <NavLink
            to="/jobs"
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive ? 'bg-brand-500 text-white' : 'text-muted hover:bg-brand-50 hover:text-brand-700'
              }`
            }
          >
            Jobs
          </NavLink>
          <NavLink
            to="/jobs/new"
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive ? 'bg-brand-500 text-white' : 'border border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100'
              }`
            }
          >
            Post Job
          </NavLink>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-sand-200 bg-sand-100 px-3 py-2 text-sm font-semibold text-ink transition hover:bg-sand-200"
          >
            Logout
          </button>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
