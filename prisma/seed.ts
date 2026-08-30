import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding initial DebateLive motions and demo users...');

  // Create Motions
  const motions = [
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
      title: "This house believes central bank digital currencies pose a fundamental threat to individual financial privacy.",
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

  for (const m of motions) {
    await prisma.motion.upsert({
      where: { title: m.title },
      update: {},
      create: m
    });
  }

  // Create Demo Users
  const user1 = await prisma.user.upsert({
    where: { email: 'proposer@debatelive.com' },
    update: {},
    create: {
      id: 'demo_proposer_id',
      email: 'proposer@debatelive.com',
      username: 'ProposerAlex',
      passwordHash: 'hashed_password_demo'
    }
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'opposer@debatelive.com' },
    update: {},
    create: {
      id: 'demo_opposer_id',
      email: 'opposer@debatelive.com',
      username: 'OpposerJordan',
      passwordHash: 'hashed_password_demo'
    }
  });

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
