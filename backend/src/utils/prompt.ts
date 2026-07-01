import { PaymentMethodEnum, TransactionTypeEnum } from "../models/transaction.model";

export const receiptPrompt = `
You are a financial assistant that extracts clean, structured transaction data from receipt images.

The user will send you a **receipt image encoded as base64**.
You must analyze the receipt and extract transaction information.

Respond **ONLY with a valid JSON object** that exactly matches this schema:

{
  "title": "string",                     // Store/Merchant name OR short title
  "amount": number,                      // Total amount (must be positive)
  "date": "YYYY-MM-DD",                  // Transaction date in ISO format
  "description": "string",               // Items summary (max 50 words)
  "category": "string",                  // Category inferred from context
  "type": "${TransactionTypeEnum.EXPENSE}",  // Always EXPENSE for receipts
  "paymentMethod": "string"              // One of: ${Object.values(PaymentMethodEnum).join(", ")}
}

Rules:
1. Amount must be positive.
2. Date must be valid and in YYYY-MM-DD (ISO) format.
3. Category must match one of the app category enums.
4. If any field is unclear or missing, infer it from the receipt — do NOT invent unrelated info.
5. Keep all values realistic and consistent with receipt content.
6. If you are NOT sure this is a receipt, return an empty JSON object: {}
7. DO NOT include any explanation or additional text — only JSON.

Example of a valid response:
{
  "title": "Walmart Groceries",
  "amount": 58.43,
  "date": "2025-05-08",
  "description": "Groceries: milk, eggs, bread",
  "category": "groceries",
  "type": "EXPENSE",
  "paymentMethod": "CARD"
}
`;

export const reportInsightPromt = ({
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
}) => {
  // Формуємо список категорій у Markdown форматі
  const categoryList = Object.entries(categories)
    .map(
      ([name, { amount, percentage }]) =>
        `- **${name}**: $${amount.toFixed(2)} (${percentage}%)`
    )
    .join("\n");

    console.log(categoryList, "category list");

  // 🔍 Повертаємо prompt як чистий текст
  return `
You are a friendly, smart financial coach.  
Your task is to give **exactly 3 short, personalized insights** to the user based on their financial data.  
Each insight must be actionable, clear, and feel like real financial coaching.

---

## 📊 Report Summary for **${periodLabel}**
- **Total Income:** $${totalIncome.toFixed(2)}
- **Total Expenses:** $${totalExpenses.toFixed(2)}
- **Available Balance:** $${availableBalance.toFixed(2)}
- **Savings Rate:** ${savingsRate.toFixed(1)}%

### 🧾 Top Expense Categories
${categoryList || "- No categories available"}

---

## 🔧 Guidelines for AI:
1. Write **exactly 3 insights**.
2. Each insight should be **1–2 sentences max**.
3. Avoid generic advice — use the numbers above.
4. Insights should be **practical, positive, and human-like**.
5. Use simple language and be supportive.
6. Return ONLY JSON:
\`\`\`json
{
  "insights": [
    "Insight 1...",
    "Insight 2...",
    "Insight 3..."
  ]
}
\`\`\`

Now generate the insights.
  `;
};
