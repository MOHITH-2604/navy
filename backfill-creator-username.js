#!/usr/bin/env node

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function resolveUsername(identity) {
  if (!identity) return null;
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ username: identity }, { name: identity }],
    },
    select: { username: true },
  });
  return user?.username || null;
}

async function main() {
  console.log('Starting backfill: populate EditRequest.creatorUsername where missing');

  const requests = await prisma.editRequest.findMany({
    where: { creatorUsername: null },
    select: { id: true, creatorName: true },
  });

  console.log(`Found ${requests.length} edit requests without creatorUsername`);

  let updated = 0;
  for (const r of requests) {
    const uid = await resolveUsername(r.creatorName);
    if (uid) {
      await prisma.editRequest.update({ where: { id: r.id }, data: { creatorUsername: uid } });
      updated++;
      console.log(`Updated editRequest#${r.id} -> ${uid}`);
    } else {
      console.log(`No matching user for editRequest#${r.id} creatorName='${r.creatorName}'`);
    }
  }

  console.log(`Backfill complete. ${updated} records updated.`);
}

main()
  .catch((e) => {
    console.error('Backfill failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
