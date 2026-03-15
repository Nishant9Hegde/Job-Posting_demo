import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-white/80 bg-white/85 p-8 text-center shadow-panel">
        <p className="font-display text-4xl font-bold text-ink">404</p>
        <p className="mt-2 text-sm text-muted">The page you requested does not exist.</p>
        <Link
          to="/"
          className="mt-5 inline-block rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Go home
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
