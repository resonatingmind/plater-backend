import { prisma } from '../config/db';

export const startShopAutoCloseScheduler = () => {
  // Run every minute
  setInterval(async () => {
    try {
      const now = new Date();
      // Format current time as HH:mm to match the closingTime format
      const currentHours = now.getHours().toString().padStart(2, '0');
      const currentMinutes = now.getMinutes().toString().padStart(2, '0');
      const currentTimeString = `${currentHours}:${currentMinutes}`;

      console.log(`[Scheduler] Checking for shops to close at ${currentTimeString}`);

      // Find restaurants that are currently active and have reached their closing time
      // We only close them if they are CURRENTLY active.
      const restaurantsToClose = await prisma.restaurant.findMany({
        where: {
          isActive: true,
          closingTime: currentTimeString,
        },
      });

      if (restaurantsToClose.length > 0) {
        console.log(`[Scheduler] Closing ${restaurantsToClose.length} restaurants`);
        
        await prisma.restaurant.updateMany({
          where: {
            id: {
              in: restaurantsToClose.map(r => r.id),
            },
          },
          data: {
            isActive: false,
          },
        });
      }
    } catch (error) {
      console.error('[Scheduler] Error in auto-close scheduler:', error);
    }
  }, 60000); // 1 minute
};
