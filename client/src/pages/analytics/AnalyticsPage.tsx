import { useEffect, useState } from "react";
import { analyticsService } from "../../services/analyticsService";
import { Pie, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement
);

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const res = await analyticsService.getOverview();
      setData(res);
    } catch (err) {
      console.error("Analytics load error:", err);
    }
    setLoading(false);
  };

  if (loading) return <p>Завантаження...</p>;
  if (!data) return <p>Немає даних</p>;

  return (
    <div className="space-y-8 text-[#4a3d35]">
      <h1 className="text-2xl font-semibold">Аналітика</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SummaryCard title="Доходи" value={`$${data.totalIncome}`} color="green" />
        <SummaryCard title="Витрати" value={`$${data.totalExpenses}`} color="red" />
        <SummaryCard title="Баланс" value={`$${data.balance}`} color="brown" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Expenses by category */}
        <div className="bg-white p-6 rounded shadow border border-[#e5dad3]">
          <h2 className="text-lg font-medium mb-4">Витрати за категоріями</h2>
          <Pie
            data={{
              labels: data.topCategories.map((c: any) => c.name),
              datasets: [
                {
                  label: "Витрати",
                  data: data.topCategories.map((c: any) => c.amount),
                  backgroundColor: [
                    "#d7b49e",
                    "#c49b86",
                    "#b58974",
                    "#a06b55",
                    "#8b5e47",
                  ],
                },
              ],
            }}
          />
        </div>

        {/* Income vs expenses (line chart) */}
        <div className="bg-white p-6 rounded shadow border border-[#e5dad3]">
          <h2 className="text-lg font-medium mb-4">Дохід vs Витрати</h2>

          <Line
            data={{
              labels: data.history.map((h: any) => h.label),
              datasets: [
                {
                  label: "Доходи",
                  data: data.history.map((h: any) => h.income),
                  borderColor: "green",
                },
                {
                  label: "Витрати",
                  data: data.history.map((h: any) => h.expense),
                  borderColor: "red",
                },
              ],
            }}
          />
        </div>
      </div>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  color,
}: {
  title: string;
  value: string;
  color: "green" | "red" | "brown";
}) {
  const colors: any = {
    green: "text-green-700 bg-green-100",
    red: "text-red-700 bg-red-100",
    brown: "text-[#4a3d35] bg-[#e8ded8]",
  };

  return (
    <div className={`p-4 rounded border shadow ${colors[color]}`}>
      <p className="text-sm">{title}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
}
