// app/api/prompts/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { checkRateLimit, getClientIp } from '../../../lib/rateLimit';
export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const q = (searchParams.get('q') || '').trim();
    const categorySlug = (searchParams.get('category') || '').trim();
    const page = Math.max(1, Number(searchParams.get('page')) || 1);
    const pageSizeRaw = Number(searchParams.get('pageSize')) || 10;
    const pageSize = Math.max(1, Math.min(50, pageSizeRaw));

    const where: any = {};
    if (q) {
      where.OR = [
        { title:   { contains: q } },   // ← sin mode
        { content: { contains: q } },   // ← sin mode
      ];
    }
    if (categorySlug) where.category = { slug: categorySlug };

    const total = await prisma.prompt.count({ where });
    const data = await prisma.prompt.findMany({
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

    return NextResponse.json({ ok: true, page, pageSize, total, data });
  } catch (err) {
    console.error('GET /api/prompts error:', err);
    return NextResponse.json({ ok: false, error: 'Failed to load prompts' }, { status: 500 });
  }
}

// ---- POST: create a new prompt ----
export async function POST(req: NextRequest) {
  try {
    // --- rate limit ---
    const ip = getClientIp(req.headers);
    const rl = checkRateLimit(ip, 5, 60_000); // 5 per minute
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: 'Too many requests. Please try again shortly.' },
        { status: 429 }
      );
    }

    // --- parse body ---
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
    }

    // Expected fields
    const {
      title = '',
      content = '',
      categorySlug = '',
      authorAlias = '',
      website = '', // honeypot: should be EMPTY
    } = body as Record<string, string>;

    // --- honeypot check ---
    if (website && website.trim().length > 0) {
      // Silent discard to not tip off bots
      return NextResponse.json({ ok: true, created: false }, { status: 200 });
    }

    // --- validation (MVP-level) ---
    const t = title.trim();
    const c = content.trim();
    const a = authorAlias.trim();
    const cs = categorySlug.trim();

    if (t.length < 5 || t.length > 200) {
      return NextResponse.json({ ok: false, error: 'Title must be 5–200 chars.' }, { status: 400 });
    }
    if (c.length < 20 || c.length > 5000) {
      return NextResponse.json({ ok: false, error: 'Content must be 20–5000 chars.' }, { status: 400 });
    }
    if (!cs) {
      return NextResponse.json({ ok: false, error: 'categorySlug is required.' }, { status: 400 });
    }
    if (a.length > 80) {
      return NextResponse.json({ ok: false, error: 'authorAlias must be ≤ 80 chars.' }, { status: 400 });
    }

    const category = await prisma.category.findUnique({ where: { slug: cs } });
    if (!category) {
      return NextResponse.json({ ok: false, error: 'Unknown category.' }, { status: 400 });
    }

    // --- create ---
    const created = await prisma.prompt.create({
      data: {
        title: t,
        content: c,
        authorAlias: a || null,
        categoryId: category.id,
      },
      select: {
        id: true,
        title: true,
        authorAlias: true,
        createdAt: true,
        category: { select: { slug: true, name: true } },
      },
    });

    return NextResponse.json({ ok: true, created }, { status: 201 });
  } catch (err) {
    console.error('POST /api/prompts error:', err);
    return NextResponse.json({ ok: false, error: 'Failed to submit prompt' }, { status: 500 });
  }
}