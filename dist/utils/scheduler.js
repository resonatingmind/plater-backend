"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startShopAutoCloseScheduler = void 0;
const startShopAutoCloseScheduler = () => {
    // DISABLING AUTO-CLOSE FOR NOW AS PER USER REQUEST
    // Run every minute
    /*
    setInterval(async () => {
      try {
        const currentMinutes = getCurrentMinutes();
  
        // Close all restaurants where isActive = true and closingTimeMinutes <= currentMinutes
        const result = await prisma.restaurant.updateMany({
          where: {
            isActive: true,
            closingTimeMinutes: {
              lte: currentMinutes,
            },
          } as any,
          data: {
            isActive: false,
          },
        });
  
        if (process.env.NODE_ENV === 'development' && result.count > 0) {
          console.log(`[Scheduler] Auto-closed ${result.count} restaurants at ${currentMinutes} minutes from midnight`);
        }
      } catch (error) {
        console.error('[Scheduler] Error in auto-close scheduler:', error);
      }
    }, 60000); // 1 minute
    */
};
exports.startShopAutoCloseScheduler = startShopAutoCloseScheduler;
