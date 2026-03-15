import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { api } from '../lib/api';
import type { Application, ApplicationStatus, Job } from '../types';

const applicationStatusOptions: ApplicationStatus[] = ['pending', 'shortlisted', 'rejected'];

const applicationStatusStyles: Record<ApplicationStatus, string> = {
  pending: 'border-amber-200 bg-amber-50 text-amber-700',
  shortlisted: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  rejected: 'border-red-200 bg-red-50 text-red-700',
};

const formatApplicationStatus = (value: ApplicationStatus): string =>
  value.charAt(0).toUpperCase() + value.slice(1);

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

const formatDateTime = (value: string): string =>
  new Intl.DateTimeFormat('en-IN', {
    timeStyle: 'short',
  }).format(new Date(value));

const JobDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState<Job | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [applicationStatusDrafts, setApplicationStatusDrafts] = useState<Record<string, ApplicationStatus>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [viewingCvApplicationId, setViewingCvApplicationId] = useState<string | null>(null);
  const [updatingApplicationId, setUpdatingApplicationId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [offeredCtc, setOfferedCtc] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    const fetchData = async (): Promise<void> => {
      if (!token || !id) {
        return;
      }

      setLoading(true);
      setError('');
      setStatus('');

      try {
        const [jobResponse, applicationsResponse] = await Promise.all([
          api.getJob(token, id),
          api.listApplications(token, id),
        ]);

        setJob(jobResponse);
        setApplications(applicationsResponse);
        setApplicationStatusDrafts(
          Object.fromEntries(applicationsResponse.map((application) => [application.id, application.status])) as Record<
            string,
            ApplicationStatus
          >,
        );
        setTitle(jobResponse.title);
        setDescription(jobResponse.description);
        setSkillsText(jobResponse.skills.join(', '));
        setOfferedCtc(jobResponse.offeredCtc === null ? '' : String(jobResponse.offeredCtc));
        setLocation(jobResponse.location);
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : 'Failed to load job');
      } finally {
        setLoading(false);
      }
    };

    void fetchData();
  }, [id, token]);

  const handleUpdate = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    if (!token || !id || !job) {
      return;
    }

    setError('');
    setStatus('');

    const skills = skillsText
      .split(',')
      .map((skill) => skill.trim())
      .filter(Boolean);

    if (skills.length === 0) {
      setError('Add at least one skill');
      return;
    }

    const offeredCtcValue = offeredCtc.trim() === '' ? null : Number(offeredCtc);
    if (offeredCtcValue !== null && Number.isNaN(offeredCtcValue)) {
      setError('Offered CTC must be a valid number');
      return;
    }

    setSaving(true);

    try {
      const updatedJob = await api.updateJob(token, id, {
        title,
        description,
        skills,
        offeredCtc: offeredCtcValue,
        location,
      });
      setJob(updatedJob);
      setStatus('Job updated successfully');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Failed to update job');
    } finally {
      setSaving(false);
    }
  };

  const handleApplicationStatusSave = async (application: Application): Promise<void> => {
    if (!token || !id) {
      return;
    }

    const nextStatus = applicationStatusDrafts[application.id] ?? application.status;
    if (nextStatus === application.status) {
      return;
    }

    setError('');
    setStatus('');
    setUpdatingApplicationId(application.id);

    try {
      const updatedApplication = await api.updateApplicationStatus(token, id, application.id, nextStatus);
      setApplications((currentApplications) =>
        currentApplications.map((currentApplication) =>
          currentApplication.id === updatedApplication.id ? { ...currentApplication, ...updatedApplication } : currentApplication,
        ),
      );
      setApplicationStatusDrafts((currentDrafts) => ({
        ...currentDrafts,
        [updatedApplication.id]: updatedApplication.status,
      }));
      setStatus(`${updatedApplication.name} marked as ${formatApplicationStatus(updatedApplication.status)}.`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Failed to update application status');
      setApplicationStatusDrafts((currentDrafts) => ({
        ...currentDrafts,
        [application.id]: application.status,
      }));
    } finally {
      setUpdatingApplicationId(null);
    }
  };

  const handleViewCv = async (application: Application): Promise<void> => {
    if (!token || !id) {
      return;
    }

    const previewWindow = window.open('', '_blank');
    if (!previewWindow) {
      setError('Could not open CV preview tab');
      return;
    }

    previewWindow.opener = null;
    previewWindow.document.title = 'Opening CV';
    previewWindow.document.body.innerHTML = '<p style="font-family: sans-serif; padding: 16px;">Opening CV...</p>';

    setError('');
    setViewingCvApplicationId(application.id);

    try {
      const cvBlob = await api.getApplicationCv(token, id, application.id);
      const cvBlobUrl = URL.createObjectURL(cvBlob);
      previewWindow.location.href = cvBlobUrl;

      setTimeout(() => URL.revokeObjectURL(cvBlobUrl), 60_000);
    } catch (requestError) {
      previewWindow.close();
      setError(requestError instanceof Error ? requestError.message : 'Failed to open CV');
    } finally {
      setViewingCvApplicationId(null);
    }
  };

  const handleDelete = async (): Promise<void> => {
    if (!token || !id) {
      return;
    }

    const confirmed = window.confirm('Delete this job post? This will also remove its applications.');
    if (!confirmed) {
      return;
    }

    try {
      await api.deleteJob(token, id);
      navigate('/jobs', { replace: true });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Failed to delete job');
    }
  };

  const handleCopyShareLink = async (): Promise<void> => {
    if (!job) {
      return;
    }

    const shareLink = `${window.location.origin}/public/jobs/${job.shareToken}`;

    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError('Could not copy share link');
    }
  };

  if (!id) {
    return <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">Invalid job id.</p>;
  }

  if (loading) {
    return <p className="rounded-xl bg-white/80 p-4 text-sm text-muted">Loading job...</p>;
  }

  if (!job) {
    return <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">Job not found.</p>;
  }

  const shareLink = `${window.location.origin}/public/jobs/${job.shareToken}`;

  return (
    <section className="grid gap-4 lg:grid-cols-[2fr,1fr]">
      <article className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-panel">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-3xl font-bold text-ink">Manage job</h1>
            <p className="text-sm text-muted">Update details and keep this role ready for incoming applicants.</p>
          </div>
          <Link to="/jobs" className="text-sm font-medium text-brand-700 hover:underline">
            Back to list
          </Link>
        </div>

        <div className="mb-5 rounded-xl border border-brand-100 bg-brand-50/70 p-4">
          <p className="text-sm font-semibold text-brand-900">Public application link</p>
          <p className="mt-1 text-xs text-brand-900/80">Candidates can apply without logging in using this URL.</p>

          <div className="mt-2 flex flex-wrap gap-2">
            <input
              readOnly
              value={shareLink}
              className="min-w-0 flex-1 rounded-lg border border-brand-200 bg-white px-3 py-2 text-sm text-ink outline-none"
            />
            <button
              type="button"
              onClick={() => {
                void handleCopyShareLink();
              }}
              className="rounded-lg border border-brand-200 bg-white px-4 py-2 text-sm font-medium text-brand-700 transition hover:bg-brand-100"
            >
              {copied ? 'Link copied' : 'Copy link'}
            </button>
          </div>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4">
          <label className="block text-sm font-medium text-ink">
            Title
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none ring-brand-500 focus:ring-2"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </label>

          <label className="block text-sm font-medium text-ink">
            Description
            <textarea
              className="mt-1 min-h-28 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none ring-brand-500 focus:ring-2"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
            />
          </label>

          <label className="block text-sm font-medium text-ink">
            Skills (comma separated)
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none ring-brand-500 focus:ring-2"
              value={skillsText}
              onChange={(event) => setSkillsText(event.target.value)}
              required
            />
            <p className="mt-1 text-xs text-muted">Example: React, TypeScript, PostgreSQL</p>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-ink">
              Offered CTC
              <input
                type="number"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none ring-brand-500 focus:ring-2"
                value={offeredCtc}
                onChange={(event) => setOfferedCtc(event.target.value)}
              />
            </label>

            <label className="block text-sm font-medium text-ink">
              Location
              <input
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none ring-brand-500 focus:ring-2"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                required
              />
            </label>
          </div>

          {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          {status ? <p className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{status}</p> : null}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-brand-500 px-5 py-2 font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>

            <button
              type="button"
              onClick={() => {
                void handleDelete();
              }}
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
            >
              Delete job
            </button>
          </div>
        </form>
      </article>

      <aside className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-panel">
        <h2 className="font-display text-2xl font-bold text-ink">Applications ({applications.length})</h2>

        <div className="mt-4 space-y-3">
          {applications.length === 0 ? (
            <p className="rounded-lg bg-slate-50 p-3 text-sm text-muted">No applications yet.</p>
          ) : (
            applications.map((application) => {
              const draftStatus = applicationStatusDrafts[application.id] ?? application.status;
              const isStatusDirty = draftStatus !== application.status;

              return (
                <article key={application.id} className="rounded-lg border border-slate-200 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-ink">{application.name}</p>
                    <div className="flex items-center gap-1">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${applicationStatusStyles[application.status]}`}
                      >
                        {formatApplicationStatus(application.status)}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">
                        {formatDateTime(application.createdAt)}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-muted">{application.email}</p>
                  <p className="text-sm text-muted">{application.phone}</p>
                  <p className="mt-1 text-sm text-ink">
                    Expected CTC: {formatCurrency(application.expectedCtc)}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <select
                      value={draftStatus}
                      onChange={(event) => {
                        setApplicationStatusDrafts((currentDrafts) => ({
                          ...currentDrafts,
                          [application.id]: event.target.value as ApplicationStatus,
                        }));
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none ring-brand-500 focus:ring-2"
                    >
                      {applicationStatusOptions.map((option) => (
                        <option key={option} value={option}>
                          {formatApplicationStatus(option)}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={!isStatusDirty || updatingApplicationId === application.id}
                      onClick={() => {
                        void handleApplicationStatusSave(application);
                      }}
                      className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updatingApplicationId === application.id ? 'Updating...' : 'Update status'}
                    </button>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={viewingCvApplicationId === application.id}
                      onClick={() => {
                        void handleViewCv(application);
                      }}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-ink transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {viewingCvApplicationId === application.id ? 'Opening CV...' : 'View CV'}
                    </button>
                    <a
                      href={`mailto:${application.email}`}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-ink transition hover:bg-slate-100"
                    >
                      Email
                    </a>
                    <a
                      href={`tel:${application.phone.replace(/\s+/g, '')}`}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-ink transition hover:bg-slate-100"
                    >
                      Call
                    </a>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </aside>
    </section>
  );
};

export default JobDetailPage;
