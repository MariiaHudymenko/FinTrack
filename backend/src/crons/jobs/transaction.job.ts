import mongoose from "mongoose";
import TransactionModel from "../../models/transaction.model";
import { calculateNextOccurrence } from "../../utils/helper";

export const processRecurringTransactions = async () => {
  const now = new Date();
  let processedCount = 0;
  let failedCount = 0;

  try {
    const transactionCursor = TransactionModel.find({
      isRecurring: true,
      nextRecurringDate: { $lte: now },
    }).cursor();

    console.log("Starting recurring transaction process...");

    for await (const tx of transactionCursor) {
      const nextDate = calculateNextOccurrence(
        tx.nextRecurringDate!,
        tx.recurringInterval!
      );

      const session = await mongoose.startSession();

      try {
        await session.withTransaction(
          async () => {
            // 1. Створюємо нову транзакцію — копію
            await TransactionModel.create(
              [
                {
                  ...tx.toObject(),
                  _id: new mongoose.Types.ObjectId(),
                  title: `Recurring - ${tx.title}`,
                  date: tx.nextRecurringDate,
                  isRecurring: false,
                  nextRecurringDate: null,
                  recurringInterval: null,
                  lastProcessed: null,
                },
              ],
              { session }
            );

            // 2. Оновлюємо оригінальну транзакцію
            await TransactionModel.updateOne(
              { _id: tx._id },
              {
                $set: {
                  nextRecurringDate: nextDate,
                  lastProcessed: now,
                },
              },
              { session }
            );
          },
          {
            maxCommitTimeMS: 20000,
          }
        );

        processedCount++;

        console.log(
          `Processed recurring transaction: ${tx._id} → next at ${nextDate}`
        );
      } catch (error: any) {
        failedCount++;
        console.log(
          `Failed recurring tx: ${tx._id} — ${error?.message || "Unknown error"}`
        );
      } finally {
        session.endSession();
      }
    }

    console.log(`Processed: ${processedCount} transactions`);
    console.log(`Failed: ${failedCount} transactions`);

    return {
      success: true,
      processedCount,
      failedCount,
    };
  } catch (error: any) {
    console.error("Recurring processing error:", error);

    return {
      success: false,
      error: error?.message,
    };
  }
};
