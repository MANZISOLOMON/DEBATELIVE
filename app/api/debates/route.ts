import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { motionId, userId: bodyUserId, side = 'PROPOSER' } = body;

    if (!motionId) {
      return NextResponse.json({ error: 'motionId is required' }, { status: 400 });
    }

    // Prefer session user, fall back to body userId for socket-level joins
    const sessionUser = await getSessionUser();
    let activeUserId = sessionUser?.id || bodyUserId;

    if (!activeUserId) {
      return NextResponse.json({ error: 'Authentication required to create a debate room' }, { status: 401 });
    }

    // Validate user exists
    const user = await prisma.user.findUnique({ where: { id: activeUserId } });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Ensure motion exists
    let motion = await prisma.motion.findUnique({ where: { id: motionId } });
    if (!motion) {
      motion = await prisma.motion.findFirst();
      if (!motion) {
        return NextResponse.json({ error: 'No debate motions found' }, { status: 404 });
      }
    }

    // Create Debate record with creator as first participant
    const debate = await prisma.debate.create({
      data: {
        motionId: motion.id,
        status: 'PENDING',
        participants: {
          create: {
            userId: activeUserId,
            side: side,
          }
        }
      },
      include: {
        motion: true,
        participants: {
          include: { user: true }
        }
      }
    });

    return NextResponse.json({
      id: debate.id,
      inviteCode: debate.inviteCode,
      status: debate.status,
      motion: debate.motion,
      creatorUserId: activeUserId,
      participants: debate.participants
    }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating debate:', error);
    return NextResponse.json({ error: error.message || 'Failed to create debate' }, { status: 500 });
  }
}

