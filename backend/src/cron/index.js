import cron from 'node-cron';
import { runWeeklyProcessing } from './weeklyProcessing.js';

export function scheduleCronJobs() {
  // Every Sunday at 00:00 — weekly matching income, level sponsor, leader rank, reward processing
  cron.schedule('0 0 * * 0', async () => {
    try {
      await runWeeklyProcessing();
    } catch (err) {
      console.error('Weekly processing cron failed:', err);
    }
  });

  console.log('🕐 Cron jobs scheduled (weekly matching income — every Sunday 00:00)');
}
