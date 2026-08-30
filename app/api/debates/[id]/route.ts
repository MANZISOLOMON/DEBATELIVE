import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const debate = await prisma.debate.findUnique({
      where: { id },
      include: {
        motion: true,
        participants: {
          include: {
            user: {
              select: { id: true, username: true, email: true }
            }
          }
        },
        transcripts: {
          orderBy: { timestamp: 'asc' },
          include: {
            speaker: { select: { id: true, username: true } }
          }
        },
        scorecard: true
      }
    });

    if (!debate) {
      return NextResponse.json({ error: 'Debate room not found' }, { status: 404 });
    }

    return NextResponse.json(debate, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching debate metadata:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch debate' }, { status: 500 });
  }
}
