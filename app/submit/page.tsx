// app/submit/page.tsx
import { prisma } from '../../lib/prisma';
import SubmitForm from '../../components/SubmitForm';

export const runtime = 'nodejs';

export default async function SubmitPage() {
  // Load categories for the select
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    select: { slug: true, name: true },
  });

  return (
    <section className="space-y-5">
      <h1 className="text-xl font-semibold">Submit a Prompt</h1>
      <p className="text-sm text-neutral-400">
        Share a helpful prompt with everyone.
      </p>

      <SubmitForm categories={categories} />
    </section>
  );
}
