import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { api } from '../lib/api';

const CreateJobPage = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [offeredCtc, setOfferedCtc] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    if (!token) {
      setError('Not authenticated');
      return;
    }

    setError('');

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
      const createdJob = await api.createJob(token, {
        title,
        description,
        skills,
        offeredCtc: offeredCtcValue,
        location,
      });
      navigate(`/jobs/${createdJob.id}`, { replace: true });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Failed to create job');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl rounded-2xl border border-white/80 bg-white/85 p-6 shadow-panel">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h1 className="font-display text-3xl font-bold text-ink">Create a new job</h1>
        <Link to="/jobs" className="text-sm font-medium text-brand-700 hover:underline">
          Back to jobs
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-ink">
          Title
          <input
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none ring-brand-500 focus:ring-2"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Frontend Developer"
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
            placeholder="React, Node.js, PostgreSQL"
            required
          />
          <p className="mt-1 text-xs text-muted">Tip: list 3-8 skills so candidates self-filter before applying.</p>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-ink">
            Offered CTC
            <input
              type="number"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none ring-brand-500 focus:ring-2"
              value={offeredCtc}
              onChange={(event) => setOfferedCtc(event.target.value)}
              placeholder="1200000"
              min={0}
              step={1000}
            />
            <p className="mt-1 text-xs text-muted">Optional. Leave blank if you do not want to disclose salary.</p>
          </label>

          <label className="block text-sm font-medium text-ink">
            Location
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none ring-brand-500 focus:ring-2"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Bengaluru / Remote"
              required
            />
          </label>
        </div>

        {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-brand-500 px-5 py-2 font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {saving ? 'Creating...' : 'Create job'}
        </button>
      </form>
    </section>
  );
};

export default CreateJobPage;
