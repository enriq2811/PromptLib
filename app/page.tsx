// app/page.tsx
import Link from 'next/link';
import { redirect } from 'next/navigation';
import PromptCard from '../components/PromptCard';
import { prisma } from '../lib/prisma';

export const runtime = 'nodejs';

type PageProps = {
  searchParams?: { [key: string]: string | string[] | undefined };
};

function toStringParam(v: string | string[] | undefined) {
  return typeof v === 'string' ? v : '';
}

function buildQuery(params: Record<string, string | number | undefined>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') sp.set(k, String(v));
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : '/';
}

export default async function HomePage({ searchParams }: PageProps) {
  // --- filters & pagination from URL ---
  const qParam = toStringParam(searchParams?.q)?.trim();
  const categoryParam = toStringParam(searchParams?.category)?.trim();

  const page = Math.max(1, Number(toStringParam(searchParams?.page)) || 1);
  const pageSizeRaw = Number(toStringParam(searchParams?.pageSize)) || 10;
  const pageSize = Math.max(1, Math.min(50, pageSizeRaw)); // clamp 1..50

  // --- categories for the filter <select> ---
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    select: { slug: true, name: true },
  });

  // --- build Prisma "where" ---
  const where: any = {};
  if (qParam) where.OR = [{ title: { contains: qParam } }, { content: { contains: qParam } }];
  if (categoryParam) where.category = { slug: categoryParam };

  // --- total & pages ---
  const total = await prisma.prompt.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  // If someone requests ?page bigger than totalPages, send them to the last page
  if (total > 0 && page > totalPages) {
    redirect(
      buildQuery({
        q: qParam || undefined,
        category: categoryParam || undefined,
        page: totalPages,
        pageSize,
      })
    );
  }

  // --- current page data ---
  const prompts = await prisma.prompt.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * pageSize,
    take: pageSize,
    select: {
      id: true,
      title: true,
      content: true,
      authorAlias: true,
      createdAt: true,
      category: { select: { slug: true, name: true } },
    },
  });

  // --- serialize for client component ---
  const serialized = prompts.map((p) => ({
    id: p.id,
    title: p.title,
    content: p.content,
    authorAlias: p.authorAlias,
    createdAt: p.createdAt instanceof Date ? p.createdAt.toISOString() : String(p.createdAt),
    category: p.category,
  }));

  // "Showing X–Y of Z"
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <section className="space-y-6">
      <h1 className="h1">Latest Prompts</h1>

      {/* Search + Filter (GET form updates URL) */}
      <form method="GET" className="flex flex-wrap items-end gap-4">
        {/* Reset page to 1 whenever we apply filters */}
        <input type="hidden" name="page" value="1" />

        <div className="form-control">
          <label htmlFor="q" className="label py-1">
            <span className="label-text text-xs">Search</span>
          </label>
          <input
            id="q"
            name="q"
            type="text"
            defaultValue={qParam}
            placeholder="Find by title or content…"
            className="input input-bordered w-72"
          />
        </div>

        <div className="form-control">
          <label htmlFor="category" className="label py-1">
            <span className="label-text text-xs">Category</span>
          </label>
          <select
            id="category"
            name="category"
            defaultValue={categoryParam}
            className="select select-bordered"
          >
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-control">
          <label htmlFor="pageSize" className="label py-1">
            <span className="label-text text-xs">Per page</span>
          </label>
          <input
            id="pageSize"
            name="pageSize"
            type="number"
            min={1}
            max={50}
            defaultValue={pageSize}
            className="input input-bordered w-24"
          />
        </div>

        <button type="submit" className="btn btn-primary btn-sm">
          Apply
        </button>

        {/* Reset to page 1 but keep the chosen pageSize */}
        <Link
          href={buildQuery({ page: 1, pageSize })}
          className="btn btn-ghost btn-sm"
        >
          Reset
        </Link>
      </form>

      {/* Results */}
      {serialized.length === 0 ? (
        <p className="muted">No prompts match your filters.</p>
      ) : (
        <div className="space-y-4">
          {serialized.map((p) => (
            <PromptCard key={p.id} {...p} />
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-between border-t border-neutral-800 pt-4 text-sm">
        <div className="opacity-70">
          Showing <span className="font-medium">{from}</span>–<span className="font-medium">{to}</span> of{' '}
          <span className="font-medium">{total}</span> • Page {page} of {totalPages}
        </div>

        <div className="flex gap-2">
          {hasPrev ? (
            <Link
              href={buildQuery({
                q: qParam || undefined,
                category: categoryParam || undefined,
                page: page - 1,
                pageSize,
              })}
              className="btn btn-ghost btn-sm"
              rel="prev"
            >
              ← Prev
            </Link>
          ) : (
            <button className="btn btn-ghost btn-sm" disabled>
              ← Prev
            </button>
          )}

          {hasNext ? (
            <Link
              href={buildQuery({
                q: qParam || undefined,
                category: categoryParam || undefined,
                page: page + 1,
                pageSize,
              })}
              className="btn btn-ghost btn-sm"
              rel="next"
            >
              Next →
            </Link>
          ) : (
            <button className="btn btn-ghost btn-sm" disabled>
              Next →
            </button>
          )}
        </div>
      </div>
    </section>
  );
}