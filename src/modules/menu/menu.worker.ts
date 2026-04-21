import cron from 'node-cron';
import { prisma } from '../../config/db';
import { subDays } from 'date-fns';

/**
 * Scoring Formula:
 * score = (orders in last 7 days * 0.7) + (orders in last 30 days * 0.3)
 * Count total quantity sold per item.
 */

async function updateBestsellers() {
  console.log('Running Bestseller Update Job...');
  
  try {
    const restaurants = await prisma.restaurant.findMany({
      select: { id: true, name: true }
    });

    const now = new Date();
    const sevenDaysAgo = subDays(now, 7);
    const thirtyDaysAgo = subDays(now, 30);

    for (const restaurant of restaurants) {
      // 1. Get total orders count for cold start handling
      const totalOrdersCount = await prisma.order.count({
        where: { restaurantId: restaurant.id }
      });

      // 2. Aggregate OrderItem data
      // We need quantity for last 7 days and last 30 days.
      // Since prisma doesn't support complex aggregations easily across time periods in one go with group by,
      // we can do it in two steps or use raw query if needed.
      // But let's try to keep it simple with Prisma.

      const last30DaysItems = await prisma.orderItem.findMany({
        where: {
          order: {
            restaurantId: restaurant.id,
            createdAt: { gte: thirtyDaysAgo }
          }
        },
        select: {
          menuItemId: true,
          quantity: true,
          createdAt: true
        }
      });

      if (totalOrdersCount < 20) {
        // Fallback: Select most recently added items if needed, or clear bestsellers
        // The requirement says: "Do NOT mark any bestseller OR Fallback: Select most recently added items"
        // Let's go with fallback to most recently added 3 items if they exist.
        
        const recentItems = await prisma.menuItem.findMany({
          where: { restaurantId: restaurant.id },
          orderBy: { createdAt: 'desc' },
          take: 3,
          select: { id: true }
        });

        const recentItemIds = recentItems.map(i => i.id);

        await prisma.menuItem.updateMany({
          where: { restaurantId: restaurant.id },
          data: { isBestseller: false }
        });

        if (recentItemIds.length > 0) {
          await prisma.menuItem.updateMany({
            where: { id: { in: recentItemIds } },
            data: { isBestseller: true }
          });
        }
        
        console.log(`Restaurant ${restaurant.name}: Cold start handled (Recent items marked).`);
        continue;
      }

      const scores: Record<string, number> = {};

      last30DaysItems.forEach(item => {
        if (!item.menuItemId) return;
        
        const isLast7Days = item.createdAt >= sevenDaysAgo;
        const weight = isLast7Days ? 0.7 : 0.3;
        
        // Wait, the formula says: (orders in last 7 days * 0.7) + (orders in last 30 days * 0.3)
        // If an item is sold in last 7 days, it's also in last 30 days.
        // Let's interpret "orders in last 30 days" as "total orders in 30 days" (including last 7 days)
        // OR as "orders in (30 - 7) days"?
        // Usually these formulas mean: Score = W1 * Q1 + W2 * Q2
        // If we use Q_7d and Q_30d:
        // Score = (Q_7d * 0.7) + (Q_30d * 0.3)
        
        if (!scores[item.menuItemId]) scores[item.menuItemId] = 0;
        
        // Add to 30d component
        scores[item.menuItemId] += item.quantity * 0.3;
        
        // Add to 7d component if applicable
        if (isLast7Days) {
          scores[item.menuItemId] += item.quantity * 0.7;
        }
      });

      const sortedItems = Object.entries(scores)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5) // Top 3-5
        .filter(([, score]) => score > 0);

      const bestsellerIds = sortedItems.map(([id]) => id);

      // Reset all
      await prisma.menuItem.updateMany({
        where: { restaurantId: restaurant.id },
        data: { isBestseller: false }
      });

      // Set new bestsellers
      if (bestsellerIds.length > 0) {
        await prisma.menuItem.updateMany({
          where: { id: { in: bestsellerIds } },
          data: { isBestseller: true }
        });
      }

      console.log(`Restaurant ${restaurant.name}: Updated ${bestsellerIds.length} bestsellers.`);
    }
  } catch (error) {
    console.error('Error updating bestsellers:', error);
  }
}

export function initBestsellerWorker() {
  // Run every 1 hour
  cron.schedule('0 * * * *', () => {
    updateBestsellers();
  });

  // Run once on startup
  updateBestsellers();
}
