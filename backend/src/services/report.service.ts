import mongoose from "mongoose";
import ReportSettingModel, { ReportFrequencyEnum } from "../models/report-setting.model";
import ReportModel from "../models/report.model";
import TransactionModel, { TransactionTypeEnum } from "../models/transaction.model";
import { NotFoundException } from "../utils/app-error";
import { calculateNextOccurrence } from "../utils/helper";
import { UpdateReportSettingType } from "../validators/report.validator";
import { convertToDollarUnit } from "../utils/format-currency";
import { format, isBefore } from "date-fns";
import { genAI, genAIModel } from "../config/google-ai.config";
import { createUserContent } from "@google/genai";
import { reportInsightPromt } from "../utils/prompt";


export const getAllReportsService = async (
  userId: string,
  pagination: { pageSize: number; pageNumber: number }
) => {
  const query: Record<string, any> = { userId };

  const { pageSize, pageNumber } = pagination;
  const skip = (pageNumber - 1) * pageSize;

  const [reports, totalCount] = await Promise.all([
    ReportModel.find(query)
      .skip(skip)
      .limit(pageSize)
      .sort({ createdAt: -1 }),
    ReportModel.countDocuments(query),
  ]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return {
    reports,
    pagination: {
      pageSize,
      pageNumber,
      totalCount,
      totalPages,
      skip,
    },
  };
};




export const updateReportSettingService = async (
  userId: string,
  body: UpdateReportSettingType
) => {
  const { isEnabled } = body;

  const existingReportSetting = await ReportSettingModel.findOne({ userId });
  if (!existingReportSetting) {
    throw new NotFoundException("Report setting not found");
  }

  const frequency = existingReportSetting.frequency;
  const now = new Date();

  let nextReportDate: Date | null = null;

  if (isEnabled) {
    const currentNext = existingReportSetting.nextReportDate;

    // Якщо звіт вимкнено або дата пройшла → перераховувати
    if (!currentNext || isBefore(currentNext, now)) {
      nextReportDate = calculateNextReportDate(
        existingReportSetting.lastSentDate,
        frequency
      );
    } else {
      nextReportDate = currentNext;
    }
  } else {
    nextReportDate = null;
  }

  return await ReportSettingModel.findOneAndUpdate(
    { userId },
    { isEnabled, nextReportDate },
    { new: true }
  );
};


function calculateNextReportDate(lastSentDate: Date | undefined, frequency: string): Date | null {
  return new Date();
}



export const generateReportService = async (
  userId: string,
  fromDate: Date,
  toDate: Date
) => {
  const results = await TransactionModel.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        date: { $gte: fromDate, $lte: toDate },
      },
    },
    {
      $facet: {
        summary: [
          {
            $group: {
              _id: null,
              totalIncome: {
                $sum: {
                  $cond: [
                    { $eq: ["$type", TransactionTypeEnum.INCOME] },
                    { $abs: "$amount" },
                    0,
                  ],
                },
              },
              totalExpenses: {
                $sum: {
                  $cond: [
                    { $eq: ["$type", TransactionTypeEnum.EXPENSE] },
                    { $abs: "$amount" },
                    0,
                  ],
                },
              },
            },
          },
        ],
        categories: [
          { $match: { type: TransactionTypeEnum.EXPENSE } },
          { $group: { _id: "$category", total: { $sum: { $abs: "$amount" } } } },
          { $sort: { total: -1 } },
          { $limit: 5 },
        ],
      },
    },
    {
      $project: {
        totalIncome: { $arrayElemAt: ["$summary.totalIncome", 0] },
        totalExpenses: { $arrayElemAt: ["$summary.totalExpenses", 0] },
        categories: 1,
      },
    },
  ]);

  if (!results?.length) return null;

  const { totalIncome = 0, totalExpenses = 0, categories = [] } = results[0];

  const byCategory = categories.reduce(
    (acc: any, { _id, total }: any) => {
      acc[_id] = {
        amount: convertToDollarUnit(total),
        percentage:
          totalExpenses > 0 ? Math.round((total / totalExpenses) * 100) : 0,
      };
      return acc;
    },
    {} as Record<string, { amount: number; percentage: number }>
  );

  const availableBalance = totalIncome - totalExpenses;
  const savingsRate = calculateSavingRate(totalIncome, totalExpenses);

  const periodLabel = `${format(fromDate, "MMMM d")} - ${format(
    toDate,
    "d, yyyy"
  )}`;

  const insights = await generateInsightsAI({
    totalIncome,
    totalExpenses,
    availableBalance,
    savingsRate,
    categories: byCategory,
    periodLabel,
  });

  return {
    periodLabel, // <— тепер ключ співпадає з report.job.ts !!!
    summary: {
      income: convertToDollarUnit(totalIncome),
      expenses: convertToDollarUnit(totalExpenses),
      balance: convertToDollarUnit(availableBalance),
      savingsRate: Number(savingsRate.toFixed(1)),
      topCategories: Object.entries(byCategory).map(([name, cat]: any) => ({
        name,
        amount: cat.amount,
        percentage: cat.percentage,
      })),
    },
    insights,
  };
};


async function generateInsightsAI({
  totalIncome,
  totalExpenses,
  availableBalance,
  savingsRate,
  categories,
  periodLabel,
}: {
  totalIncome: number;
  totalExpenses: number;
  availableBalance: number;
  savingsRate: number;
  categories: Record<string, { amount: number; percentage: number }>;
  periodLabel: string;
}) {
  try {
    const prompt = reportInsightPromt({
      totalIncome: convertToDollarUnit(totalIncome),
      totalExpenses: convertToDollarUnit(totalExpenses),
      availableBalance: convertToDollarUnit(availableBalance),
      savingsRate: Number(savingsRate.toFixed(1)),
      categories,
      periodLabel,
    });

    const result = await genAI.models.generateContent({
      model: genAIModel,
      contents: [createUserContent([prompt])],
      config: { responseMimeType: "application/json" },
    });

    const response = result.text;
    console.log(response);
    const cleaned = response?.replace(/```(?:json)?\n?/g, "").trim();

    if (!cleaned) return [];

    return JSON.parse(cleaned);
  } catch (error) {
    return [];
  }
}





function calculateSavingRate(totalIncome: number, totalExpenses: number) {
  if (totalIncome <= 0) return 0;
  const savingRate = ((totalIncome - totalExpenses) / totalIncome) * 100;
  return parseFloat(savingRate.toFixed(2));
}
