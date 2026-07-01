import { addDays, addMonths, addWeeks, addYears, startOfMonth } from "date-fns";
import { RecurringIntervalEnum } from "../models/transaction.model";

/**
 * Обчислює наступну дату звіту.
 * - Якщо lastSentDate передана → наступний місяць після неї
 * - Якщо lastSentDate немає → наступний місяць після поточного
 */
export function calulateNextReportDate(lastSentDate?: Date): Date {
  
  const baseDate = lastSentDate || new Date();

  // Початок місяця базової дати
  const start = startOfMonth(baseDate);

  // Початок наступного місяця
  const nextMonthStart = startOfMonth(addMonths(start, 1));

  return nextMonthStart;
}

export function calculateNextOccurrence(
  date: Date,
  recurringInterval: keyof typeof RecurringIntervalEnum
){
  const base = new Date(date)
  base.setHours(0,0,0,0);

  switch(recurringInterval){
    case RecurringIntervalEnum.DAILY: return addDays(base, 1);
    case RecurringIntervalEnum.WEEKLY: return addWeeks(base, 1);
    case RecurringIntervalEnum.MONTHLY: return addMonths(base, 1);
    case RecurringIntervalEnum.YEARLY: return addYears(base, 1);
    default: return base;
  }
}
