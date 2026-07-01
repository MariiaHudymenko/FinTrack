import cron from "node-cron";
import { processRecurringTransactions } from "./jobs/transaction.job";
import { processReportJob } from "./jobs/report.job";

const scheduleJob = (name: string, time: string, job: () => Promise<void>) => {
  console.log(`Scheduling job "${name}" at "${time}"`);

  return cron.schedule(
    time,
    async () => {
      try {
        console.log(`Job "${name}" started`);
        await job();
        console.log(`Job "${name}" completed`);
      } catch (error) {
        console.log(`Job "${name}" failed`, error);
      }
    },
    {
      scheduled: true,
      timezone: "UTC", 
    }
  );
};


export const startJobs = () => {
  return [
    scheduleJob(
      "Transaction",
      "* * * * *",
      async () => {
        const result = await processRecurringTransactions();
        console.log("Recurring job result:", result);
      }
    ),
    
    // run 2:30am every first or the month
    scheduleJob("Reports", "* * * * *", processReportJob)
  ];
};
