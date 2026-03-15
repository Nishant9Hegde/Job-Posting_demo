import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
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

const PublicJobPage = () => {
  const { shareToken } = useParams<{ shareToken: string }>();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingError, setLoadingError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [expectedCtc, setExpectedCtc] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  useEffect(() => {
    const fetchJob = async (): Promise<void> => {
      if (!shareToken) {
        setLoading(false);
        setLoadingError('Invalid share token.');
        return;
      }

      setLoading(true);
      setLoadingError('');

      try {
        const response = await api.getPublicJob(shareToken);
        setJob(response);
      } catch (requestError) {
        setLoadingError(requestError instanceof Error ? requestError.message : 'Job not found');
      } finally {
        setLoading(false);
      }
    };

    void fetchJob();
  }, [shareToken]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    if (!shareToken) {
      return;
    }

    if (!cvFile) {
      setSubmitError('CV file is required');
      return;
    }

    setSubmitError('');
    setSubmitSuccess('');
    setSubmitting(true);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('phone', phone);
    formData.append('cv', cvFile);

    if (expectedCtc.trim() !== '') {
      formData.append('expectedCtc', expectedCtc);
    }

    try {
      const application = await api.submitApplication(shareToken, formData);
      setSubmitSuccess(`Application submitted successfully. Current status: ${application.status}.`);
      setName('');
      setEmail('');
      setPhone('');
      setExpectedCtc('');
      setCvFile(null);
      setFileInputKey((current) => current + 1);
    } catch (requestError) {
      setSubmitError(requestError instanceof Error ? requestError.message : 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-8 sm:px-8">
      <div className="mx-auto grid w-full max-w-6xl gap-4 lg:grid-cols-[2fr,1fr]">
        <article className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-panel">
          {loading ? <p className="text-sm text-muted">Loading job...</p> : null}

          {loadingError ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{loadingError}</p> : null}

          {job ? (
            <>
              <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Open role</p>
              <h1 className="mt-1 font-display text-4xl font-bold text-ink">{job.title}</h1>
              <p className="mt-2 text-sm text-muted">{job.location}</p>
              <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                Apply by filling the form on the right and attaching your CV.
              </p>

              <p className="mt-5 leading-relaxed text-ink">{job.description}</p>

              <div className="mt-5 flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <span key={skill} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                    {skill}
                  </span>
                ))}
              </div>

              <p className="mt-5 text-sm font-semibold text-ink">Offered CTC: {formatCurrency(job.offeredCtc)}</p>
            </>
          ) : null}
        </article>

        <aside className="rounded-2xl border border-white/80 bg-white/85 p-6 shadow-panel">
          <h2 className="font-display text-2xl font-bold text-ink">Apply now</h2>
          <p className="mt-1 text-sm text-muted">Submit your profile through this public link.</p>

          <div className="mt-3 rounded-lg border border-brand-100 bg-brand-50/70 p-3 text-xs text-brand-900">
            Required: name, email, phone, and CV. Accepted CV formats: PDF, DOC, DOCX (up to 5 MB).
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <input
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-brand-500 focus:ring-2"
              placeholder="Full name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <input
              type="email"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-brand-500 focus:ring-2"
              placeholder="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <input
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-brand-500 focus:ring-2"
              placeholder="Phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
            />
            <input
              type="number"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-brand-500 focus:ring-2"
              placeholder="Expected CTC (optional)"
              value={expectedCtc}
              onChange={(event) => setExpectedCtc(event.target.value)}
            />
            <input
              key={fileInputKey}
              type="file"
              accept=".pdf,.doc,.docx"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink"
              onChange={(event) => setCvFile(event.target.files?.[0] || null)}
              required
            />

            <p className="text-xs text-muted">{cvFile ? `Selected CV: ${cvFile.name}` : 'No file selected yet.'}</p>

            {submitError ? <p className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{submitError}</p> : null}
            {submitSuccess ? <p className="rounded-lg bg-brand-50 p-2 text-sm text-brand-700">{submitSuccess}</p> : null}

            <button
              type="submit"
              disabled={submitting || !job}
              className="w-full rounded-lg bg-brand-500 px-4 py-2 font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? 'Submitting...' : 'Submit application'}
            </button>
          </form>

          <Link to="/login" className="mt-4 block text-center text-sm font-medium text-brand-700 hover:underline">
            Employer login
          </Link>
        </aside>
      </div>
    </div>
  );
};

export default PublicJobPage;
