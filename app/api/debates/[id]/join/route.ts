import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: debateId } = await params;
    const body = await request.json();
    const { side } = body;

    // Check session user
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { error: 'Authentication required. Please sign in to join this debate room.' },
        { status: 401 }
      );
    }

    if (!side || !['PROPOSER', 'OPPOSER'].includes(side)) {
      return NextResponse.json({ error: 'Valid side (PROPOSER or OPPOSER) is required' }, { status: 400 });
    }

    const debate = await prisma.debate.findUnique({
      where: { id: debateId },
      include: { participants: true }
    });

    if (!debate) {
      return NextResponse.json({ error: 'Debate not found' }, { status: 404 });
    }

    const user = sessionUser;

    // Upsert participant
    const participant = await prisma.participant.upsert({
      where: {
        userId_debateId: {
          userId: user.id,
          debateId
        }
      },
      update: {
        side
      },
      create: {
        userId: user.id,
        debateId,
        side
      },
      include: {
        user: true
      }
    });

    // Update debate status to LIVE if both sides joined
    const updatedParticipants = await prisma.participant.findMany({ where: { debateId } });
    const hasProposer = updatedParticipants.some(p => p.side === 'PROPOSER');
    const hasOpposer = updatedParticipants.some(p => p.side === 'OPPOSER');

    if (hasProposer && hasOpposer && debate.status === 'PENDING') {
      await prisma.debate.update({
        where: { id: debateId },
        data: { status: 'LIVE' }
      });
    }

    return NextResponse.json({
      success: true,
      participant,
      debateStatus: (hasProposer && hasOpposer) ? 'LIVE' : debate.status
    }, { status: 200 });
  } catch (error: any) {
    console.error('Error joining debate:', error);
    return NextResponse.json({ error: error.message || 'Failed to join debate' }, { status: 500 });
  }
}
