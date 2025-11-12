'use client';

import { useState } from 'react';

type Category = { slug: string; name: string };

export default function SubmitForm({ categories }: { categories: Category[] }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categorySlug, setCategorySlug] = useState('');
  const [authorAlias, setAuthorAlias] = useState('');
  const [website, setWebsite] = useState(''); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);

    if (title.trim().length < 5 || title.trim().length > 200) {
      setError('Title must be 5–200 characters.');
      return;
    }
    if (content.trim().length < 20 || content.trim().length > 5000) {
      setError('Prompt must be 20–5000 characters.');
      return;
    }
    if (!categorySlug) {
      setError('Please choose a category.');
      return;
    }
    if (authorAlias.trim().length > 80) {
      setError('Author alias must be ≤ 80 chars.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, categorySlug, authorAlias, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) throw new Error(data?.error || 'Failed to submit');

      setMessage('Prompt submitted! It now appears on the homepage.');
      setTitle('');
      setContent('');
      setCategorySlug('');
      setAuthorAlias('');
      setWebsite('');
    } catch (err: any) {
      setError(err.message || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-6">
      {message && (
        <div className="alert alert-success">
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      {/* Title */}
      <div className="form-control w-full gap-2">
        <label htmlFor="title" className="label p-0">
          <span className="label-text">Title *</span>
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Short, descriptive title (5–200 chars)"
          className="input input-bordered w-full"
          required
        />
      </div>

      {/* Prompt */}
      <div className="form-control w-full gap-2">
        <label htmlFor="content" className="label p-0">
          <span className="label-text">Prompt *</span>
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write the full prompt here (20–5000 chars)"
          rows={8}
          className="textarea textarea-bordered w-full resize-y"
          required
        />
      </div>

      {/* Category */}
      <div className="form-control w-full gap-2">
        <label htmlFor="category" className="label p-0">
          <span className="label-text">Category *</span>
        </label>
        <select
          id="category"
          value={categorySlug}
          onChange={(e) => setCategorySlug(e.target.value)}
          className="select select-bordered w-full"
          required
        >
          <option value="">Select…</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Author alias */}
      <div className="form-control w-full gap-2 sm:max-w-md">
        <label htmlFor="authorAlias" className="label p-0">
          <span className="label-text">Author alias (optional)</span>
        </label>
        <input
          id="authorAlias"
          type="text"
          value={authorAlias}
          onChange={(e) => setAuthorAlias(e.target.value)}
          placeholder="e.g., Enrique"
          className="input input-bordered w-full"
        />
      </div>

      {/* Honeypot (hidden) */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          type="text"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="pt-2">
        <button type="submit" disabled={submitting} className="btn btn-primary">
          {submitting ? 'Submitting…' : 'Submit Prompt'}
        </button>
      </div>
    </form>
  );
}