import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  try {
    const counts = await prisma.restaurant.count({
      where: {
        closingTimeMinutes: { lte: 1440 }
      }
    });
    console.log('Success! Count:', counts);
  } catch (err) {
    console.error('Failed!', err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
