// app/api/prompts/route.ts
import { NextRequest, NextResponse } from 'next/server';
// Usa el import relativo si tu alias @ no funciona:
import { prisma } from '../../../lib/prisma';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    // --- Parámetros de consulta ---
    const q = (searchParams.get('q') || '').trim();
    const categorySlug = (searchParams.get('category') || '').trim();

    const page = Math.max(1, Number(searchParams.get('page')) || 1);
    const pageSizeRaw = Number(searchParams.get('pageSize')) || 10;
    const pageSize = Math.max(1, Math.min(50, pageSizeRaw)); // 1..50

    // --- Construcción del filtro ---
    const where: any = {};

    if (q) {
      where.OR = [
        { title:   { contains: q, mode: 'insensitive' } },
        { content: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (categorySlug) {
      where.category = { slug: categorySlug };
    }

    // --- Total para paginación ---
    const total = await prisma.prompt.count({ where });

    // --- Consulta paginada (más recientes primero) ---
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
    return NextResponse.json(
      { ok: false, error: 'Failed to load prompts' },
      { status: 500 }
    );
  }
}
