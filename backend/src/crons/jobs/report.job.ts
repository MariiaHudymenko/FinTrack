import { endOfMonth, format, startOfMonth, subMinutes, subMonths } from "date-fns";
import ReportSettingModel from "../../models/report-setting.model";
import { UserDocument } from "../../models/user.model";
import mongoose from "mongoose";
import { generateReportService } from "../../services/report.service";
import ReportModel, { ReportStatusEnum } from "../../models/report.model";
import { sendReportEmail } from "../../mailers/report.mailer";

export const processReportJob = async () => {
  const now = new Date();

  let processedCount = 0;
  let failedCount = 0;

  const from = startOfMonth(subMonths(now, 3));
  const to = endOfMonth(subMonths(now, 3));



  try {
    const reportSettingCursor = ReportSettingModel.find({
      isEnabled: true,
      nextReportDate: { $lte: now },
    })
      .populate<{ userId: UserDocument }>("userId")
      .cursor();

    console.log("Running report");

    for await (const setting of reportSettingCursor) {
      const user = setting.userId as UserDocument;
      if (!user) {
        console.log(`User not found for settings: ${setting._id}`);
        continue;
      }

      const session = await mongoose.startSession();

      try {
        const report = await generateReportService(user.id, from, to);
        
        console.log(report, "report data");
        
        let emailSent = false;

        // ---------------- SEND EMAIL ----------------
        if (report) {
          try {
            await sendReportEmail({
              email: user.email!,
              username: user.name,
              report: {
                period: report.periodLabel
, 
                totalIncome: report.summary.income,
                totalExpenses: report.summary.expenses,
                availableBalance: report.summary.balance,
                savingsRate: report.summary.savingsRate,

                // ⚠️ FIX — correct field name is percent, not percentage
                topSpendingCategories: report.summary.topCategories.map((cat: any) => ({
                  name: cat.name,
                  percent: cat.parcent, // must match ReportEmailParams type
                })),

                insights: report.insights,
              },
              frequency: setting.frequency,
            });

            emailSent = true;
          } catch (error) {
            console.log(`Email failed for ${user.id}`, error);
          }
        }
        // ---------------- END SEND EMAIL ----------------

        // ---------------- MONGO TRANSACTION ----------------
        await session.withTransaction(
          async () => {
            const bulkReports: any[] = [];
            const bulkSettings: any[] = [];

            if (report && emailSent) {
              bulkReports.push({
                insertOne: {
                  document: {
                    userId: user.id,
                    sentDate: now,
                    period: report.periodLabel
,
                    status: ReportStatusEnum.SENT,
                    createdAt: now,
                    updatedAt: now,
                  },
                },
              });

              bulkSettings.push({
                updateOne: {
                  filter: { _id: setting._id },
                  update: {
                    $set: {
                      lastSentDate: now,
                      nextReportDate: calculateNextReportDate(now),
                      updatedAt: now,
                    },
                  },
                },
              });
            } else {
              bulkReports.push({
                insertOne: {
                  document: {
                    userId: user.id,
                    sentDate: now,
                    period:
                      report?.periodLabel
 ||
                      `${format(from, "MMMM d")}-${format(to, "d, yyyy")}`,
                    status: report
                      ? ReportStatusEnum.FAILED
                      : ReportStatusEnum.NO_ACTIVITY,
                    createdAt: now,
                    updatedAt: now,
                  },
                },
              });

              bulkSettings.push({
                updateOne: {
                  filter: { _id: setting._id },
                  update: {
                    $set: {
                      lastSentDate: null,
                      nextReportDate: calculateNextReportDate(now),
                      updatedAt: now,
                    },
                  },
                },
              });
            }

            await Promise.all([
              ReportModel.bulkWrite(bulkReports, { ordered: false }),
              ReportSettingModel.bulkWrite(bulkSettings, { ordered: false }),
            ]);
          },
          { maxCommitTimeMS: 10000 }
        );

        processedCount++;
      } catch (error) {
        console.log(`Failed to process report`, error);
        failedCount++;
      } finally {
        await session.endSession();
      }
    }

    console.log(`Processed: ${processedCount} report`);
    console.log(`Failed: ${failedCount} report`);
  } catch (error) {
    console.error("Error processing reports", error);
  }
};

// FIXED: accepts argument
function calculateNextReportDate(lastDate: Date) {
  return lastDate; // temp logic
}
