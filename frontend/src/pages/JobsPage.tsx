import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { api } from '../lib/api';
import type { Job } from '../types';

const formatCurrency = (value: number | null): string => {
  if (value === null) {
    return 'Not specified';
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
};

const formatDate = (value: string): string =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
  }).format(new Date(value));

const JobsPage = () => {
  const { token } = useAuth();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState('');

  useEffect(() => {
    const fetchJobs = async (): Promise<void> => {
      if (!token) {
        return;
      }

      setLoading(true);
      setError('');

      try {
        const response = await api.listJobs(token);
        setJobs(response);
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : 'Failed to load jobs');
      } finally {
        setLoading(false);
      }
    };

    void fetchJobs();
  }, [token]);

  const copyShareLink = async (job: Job): Promise<void> => {
    const link = `${window.location.origin}/public/jobs/${job.shareToken}`;

    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(job.id);
      setTimeout(() => setCopiedId(''), 1500);
    } catch {
      setError('Could not copy link. Please copy manually.');
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold text-ink">Your jobs</h1>
        <Link
          to="/jobs/new"
          className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          + New job
        </Link>
      </div>

      {loading ? <p className="text-sm text-muted">Loading...</p> : null}
      {error ? <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p> : null}

      {!loading && !error && jobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-sm text-muted">
          <p className="mb-2">No jobs yet.</p>
          <Link to="/jobs/new" className="font-semibold text-brand-700 hover:underline">
            Post your first job →
          </Link>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {jobs.map((job) => (
          <article key={job.id} className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-panel">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-ink">{job.title}</h2>
                <p className="mt-0.5 text-sm text-muted">{job.location} · {formatDate(job.createdAt)}</p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {job.skills.map((skill) => (
                <span key={`${job.id}-${skill}`} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
                  {skill}
                </span>
              ))}
            </div>

            {job.offeredCtc !== null ? (
              <p className="mt-3 text-sm text-muted">CTC: {formatCurrency(job.offeredCtc)}</p>
            ) : null}

            <div className="mt-4 flex gap-2">
              <Link
                to={`/jobs/${job.id}`}
                className="rounded-lg bg-brand-500 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                Manage
              </Link>
              <button
                type="button"
                onClick={() => { void copyShareLink(job); }}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-ink transition hover:bg-slate-100"
              >
                {copiedId === job.id ? '✓ Copied' : 'Copy link'}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default JobsPage;
