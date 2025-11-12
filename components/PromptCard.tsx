// components/PromptCard.tsx
'use client';
import { useState } from 'react';

type PromptCardProps = {
  id: number;
  title: string;
  content: string;
  authorAlias: string | null;
  createdAt: string;
  category: { slug: string; name: string };
};

export default function PromptCard({
  title, content, authorAlias, createdAt, category,
}: PromptCardProps) {
  const [copied, setCopied] = useState(false);
  const date = new Date(createdAt).toLocaleDateString();

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {}
  }

  return (
    <div className="card bg-base-200">
      <div className="card-body p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="card-title text-base sm:text-lg">{title}</h3>
            <div className="mt-1 text-xs text-base-content/70 flex items-center gap-2">
              <span className="badge badge-neutral">{category.name}</span>
              <span>•</span>
              <span>{date}</span>
              {authorAlias ? (
                <>
                  <span>•</span>
                  <span>by {authorAlias}</span>
                </>
              ) : null}
            </div>
          </div>

          <button
            onClick={copyToClipboard}
            className="btn btn-ghost btn-sm"
            aria-label="Copy prompt"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>

        <pre className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">
          {content}
        </pre>
      </div>
    </div>
  );
}
