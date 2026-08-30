import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: debateId } = await params;

    const transcripts = await prisma.transcript.findMany({
      where: { debateId },
      orderBy: { timestamp: 'asc' },
      include: {
        speaker: {
          select: { id: true, username: true }
        }
      }
    });

    return NextResponse.json(transcripts, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching transcripts:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch transcripts' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: debateId } = await params;
    const body = await request.json();
    const { speakerId, side, text, timestamp = 0 } = body;

    if (!speakerId || !side || !text) {
      return NextResponse.json({ error: 'speakerId, side, and text are required' }, { status: 400 });
    }

    // Ensure speaker exists or pick first user
    let speaker = await prisma.user.findUnique({ where: { id: speakerId } });
    if (!speaker) {
      speaker = await prisma.user.findFirst();
      if (!speaker) {
        speaker = await prisma.user.create({
          data: {
            email: `speaker_${Date.now()}@debatelive.com`,
            username: side === 'PROPOSER' ? 'ProposerSpeaker' : 'OpposerSpeaker',
            passwordHash: 'demo_pass'
          }
        });
      }
    }

    const transcript = await prisma.transcript.create({
      data: {
        debateId,
        speakerId: speaker.id,
        side,
        text,
        timestamp: parseFloat(timestamp.toString()) || 0.0
      },
      include: {
        speaker: {
          select: { id: true, username: true }
        }
      }
    });

    return NextResponse.json(transcript, { status: 201 });
  } catch (error: any) {
    console.error('Error ingesting transcript:', error);
    return NextResponse.json({ error: error.message || 'Failed to ingest transcript' }, { status: 500 });
  }
}
