import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

// Default seed motions if database is empty
const DEFAULT_MOTIONS = [
  {
    title: "This house believes that artificial intelligence will do more harm than good to modern education.",
    category: "Technology"
  },
  {
    title: "This house would ban the commercial use of deepfake technology.",
    category: "Technology"
  },
  {
    title: "This house would eliminate all subsidies for fossil fuel production by 2028.",
    category: "Environment"
  },
  {
    title: "This house believes that central bank digital currencies pose a fundamental threat to individual financial privacy.",
    category: "Economics"
  },
  {
    title: "This house would mandate public voting records for all judicial appointments.",
    category: "Politics"
  },
  {
    title: "This house believes universal basic income is necessary in an automated economy.",
    category: "Ethics"
  }
];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    let motions = await prisma.motion.findMany({
      where: category && category !== 'ALL' ? { category } : {},
      orderBy: { createdAt: 'desc' }
    });

    // Auto-seed if database empty
    if (motions.length === 0) {
      await prisma.motion.createMany({
        data: DEFAULT_MOTIONS,
      });
      motions = await prisma.motion.findMany({
        orderBy: { createdAt: 'desc' }
      });
    }

    return NextResponse.json(motions, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching motions:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch motions' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required. Please sign in to create a motion.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { title, category } = body;

    if (!title || !category) {
      return NextResponse.json({ error: 'Title and category are required' }, { status: 400 });
    }

    const newMotion = await prisma.motion.create({
      data: {
        title,
        category
      }
    });

    return NextResponse.json(newMotion, { status: 201 });
  } catch (error: any) {
    console.error('Error creating motion:', error);
    return NextResponse.json({ error: error.message || 'Failed to create motion' }, { status: 500 });
  }
}

