import axios from "axios";
import TransactionModel, { TransactionTypeEnum } from "../models/transaction.model";
import { BadRequestException, NotFoundException } from "../utils/app-error";
import { calculateNextOccurrence } from "../utils/helper";
import { CreateTransactionType, UpdateTransactionType } from "../validators/transaction.validator";
import { threadId } from "worker_threads";
import { genAI, genAIModel } from "../config/google-ai.config";
import { receiptPrompt } from "../utils/prompt";
import { createPartFromBase64, createUserContent } from "@google/genai";
import { uploadToCloudinary } from "../config/cloudinary.config";

export const createTransactionService = async (body: CreateTransactionType, userId: string) => {
    let nextRecurringDate: Date | undefined
    const currentDate = new Date();
    
    if(body.isRecurring && body.recurringInterval){
        const calculatedDate = calculateNextOccurrence(
            body.date,
            body.recurringInterval
        );
        nextRecurringDate = calculatedDate < currentDate 
        ? calculateNextOccurrence(currentDate, body.recurringInterval) 
        : calculatedDate; 
    }

    const transaction = await TransactionModel.create({
        ...body,
        userId,
        category: body.category,
        amount: Number(body.amount),
        isReccuring: body.isRecurring || false,
        recurringInterval: body.recurringInterval || null,
        nextRecurringDate, 
        lastProcessed: null,
    });

    return transaction;
};

export const getAllTransactionService = async (
  userId: string,
  filters: {
    keyword?: string;
    type?: keyof typeof TransactionTypeEnum;
    recurringStatus?: "RECURRING" | "NON_RECURRING";
  },
  pagination: {
    pageSize: number;
    pageNumber: number;
  }
) => {
  const { keyword, type, recurringStatus } = filters;

  const filterConditions: Record<string, any> = {
    userId,
  };

  if (keyword) {
    filterConditions.$or = [
      { title: { $regex: keyword, $options: "i" } },
      { category: { $regex: keyword, $options: "i" } },
    ];
  }

  if (type) {
    filterConditions.type = type;
  }

  if (recurringStatus) {
    if (recurringStatus === "RECURRING") {
      filterConditions.isRecurring = true;
    } else if (recurringStatus === "NON_RECURRING") {
      filterConditions.isRecurring = false;
    }
  }

  const { pageSize, pageNumber } = pagination;
  const skip = (pageNumber - 1) * pageSize;

  const [transactions, totalCount] = await Promise.all([
    TransactionModel.find(filterConditions)
      .skip(skip)
      .limit(pageSize)
      .sort({ createdAt: -1 }),

    TransactionModel.countDocuments(filterConditions),
  ]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return {
    transactions,
    pagination: {
      pageSize,
      pageNumber,
      totalCount,
      totalPages,
      skip,
    },
  };
};


export const getTransactionByIdService = async (userId: string, transactionId: string) => {
    const transaction = await TransactionModel.findOne({
        _id: transactionId, userId,
    });
    if(!transaction) throw new NotFoundException("Transaction not found")

    return transaction
};

export const duplicateTransactionService = async (
    userId: string,
    transactionId: string
) => {
    const transaction = await TransactionModel.findOne({
        _id: transactionId, userId,
    });
    if(!transaction) throw new NotFoundException("Transaction not found")

    const duplicated = await TransactionModel.create({
        ...transaction.toObject(),
        _id: undefined,
        title: `Duplicate - ${transaction.title}`,
        description: transaction.description ? `${transaction.description} (Duplicate)` : "Duplicated transaction",
        isRecurring: false,
        recurringInterval: undefined,
        nextRecurringDate: undefined,
        createAt: undefined,
        updatedAt: undefined,
    });
    return duplicated;
};

export const updateTransactionService = async(userId: string, transactionId: string, body: UpdateTransactionType) => {

    const exitingTransaction = await TransactionModel.findOne({_id: transactionId, userId,});
    if(!exitingTransaction) throw new NotFoundException("Transaction not found");
    
    const now = new Date;
    const isRecurring = body.isRecurring ?? exitingTransaction.isRecurring

    const date = body.date !== undefined ? new Date(body.date) : exitingTransaction.date

    const recurringInterval = body.recurringInterval || exitingTransaction.recurringInterval;

    let nextRecurringDate: Date | undefined;

    if(isRecurring && recurringInterval){
        const calculatedDate = calculateNextOccurrence(date, recurringInterval);

        nextRecurringDate = calculatedDate < now ? calculateNextOccurrence(now, recurringInterval) : calculatedDate;
    }

    exitingTransaction.set({
        ...(body.title && {title: body.title}),
        ...(body.description && {description: body.description}),
        ...(body.category && {category: body.category}),
        ...(body.type && {type: body.type}),
        ...(body.paymentMethod && {paymentMethod: body.paymentMethod}),
         ...(body.amount !== undefined && {amount: Number(body.amount)}),
         date, 
         isRecurring,
         recurringInterval,
         nextRecurringDate,
    });

    await exitingTransaction.save();
    return;

};

export const deleteTransactionService = async(userId: string, transactionId: string,) => {
  const deleted = await TransactionModel.findByIdAndDelete({
        _id: transactionId, userId,
    });
    if(!deleted) throw new NotFoundException("Transaction not found")

    return;
};


export const bulkDeleteTransactionService = async (
  userId: string,
  transactionIds: string[]
) => {
  const result = await TransactionModel.deleteMany({
    _id: { $in: transactionIds },
    userId,
  });

  if (result.deletedCount === 0) {
    throw new NotFoundException("No transactions found");
  }

  return {
    success: true,
    deletedCount: result.deletedCount,
  };
};


export const bulkTransactionService = async (
  userId: string,
  transactions: CreateTransactionType[]
) => {
  try {
    const bulkOps = transactions.map((tx) => ({
      insertOne: {
        document: {
          ...tx,
          userId,
          isRecurring: false,
          nextRecurringDate: null,
          recurringInterval: null,
          lastProcessed: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
    }));

    const result = await TransactionModel.bulkWrite(bulkOps, {
      ordered: true, 
    });

    return {
      success: true,
      insertedCount: result.insertedCount,
    };

  } catch (error: any) {
    throw new Error("Bulk transaction insert failed: " + error.message);
  }
};

export const scanReceiptService = async (file: Express.Multer.File | undefined) => {
  if (!file) throw new BadRequestException("No file uploaded");

  try {
    const uploadedUrl = await uploadToCloudinary(file);

    const base64String = file.buffer.toString("base64");

    const result = await genAI.models.generateContent({
      model: genAIModel,
      contents: [
        createUserContent([
          receiptPrompt,
          createPartFromBase64(base64String, file.mimetype),
        ]),
      ],
      config: {
        temperature: 0,
        topP: 1,
        responseMimeType: "application/json",
      },
    });

    const rawText = result.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleanedText = rawText.replace(/```json|```/g, "").trim();

    const data = JSON.parse(cleanedText);

    return {
      ...data,
      receiptUrl: uploadedUrl,
    };
  } catch (error: any) {
    console.error("Scan Receipt Error:", error);
    throw new BadRequestException(error.message || "Failed to scan receipt");
  }
};