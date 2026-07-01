import { ReportType } from "../@types/report.type";
import { formatCurrency } from "../utils/format-currency";
import { sendEmail } from "./mailer";
import { getReportEmailTemplate } from "./templates/report.temlate";


type ReportEmailParams = {
  email: string;
  username: string;
  report: ReportType;
  frequency: string;
};

export const sendReportEmail = async (params: ReportEmailParams) => {
  const { email, username, report, frequency } = params;

  const html = getReportEmailTemplate(
    {
      username,
      ...report,
    },
    frequency
  );

  console.log("Generated HTML:");
  console.log(html);

  const text = `
Your ${frequency} FinTrack Report (${report.period})

Income: $${formatCurrency(report.totalIncome)}
Expenses: $${formatCurrency(report.totalExpenses)}
Balance: $${formatCurrency(report.availableBalance)}
Savings Rate: ${report.savingsRate.toFixed(2)}%

${report.insights.join("\n")}
`;

console.log(text, "text");

 return sendEmail({
    to: email,
    subject: `${frequency} finTrack Report - ${report.period}`, 
    text, 
    html,
 });
};
