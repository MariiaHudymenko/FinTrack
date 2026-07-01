import { useEffect, useState } from "react";
import { analyticsService } from "../../services/analyticsService";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<any>(null);

  const fetchData = async () => {
    try {
      const data = await analyticsService.getOverview();
      setOverview(data);
    } catch (e) {
      console.error("Analytics Error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ⛔ Щоб не падало, якщо даних ще нема
  if (loading) return <p>Завантаження...</p>;
  if (!overview) return <p>Даних поки що немає</p>;

  const COLORS = ["#c49b86", "#b58a76", "#d6baa9", "#a27563", "#e0c7bb"];

  // ✨ Pie Chart categories
  const pieData =
    overview?.topCategories?.map((c: any) => ({
      name: c.name,
      value: c.amount,
    })) ?? [];

  // ✨ Line Chart (якщо backend ще не дає history — не падає)
  const lineData = overview?.history ?? [];

  return (
    <div className="space-y-8 text-[#4a3d35]">
      {/* HEADER */}
      <h1 className="text-3xl font-semibold">Аналітична панель</h1>
      <p className="text-[#6f5a52]">Ваш фінансовий огляд</p>

      {/* CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Дохід"
          value={`$${overview?.totalIncome ?? 0}`}
          color="#a9c77b"
        />
        <StatCard
          title="Витрати"
          value={`$${overview?.totalExpenses ?? 0}`}
          color="#d88b6b"
        />
        <StatCard
          title="Баланс"
          value={`$${overview?.availableBalance ?? 0}`}
          color="#8ca6c0"
        />
      </div>

      {/* LINE CHART */}
      <div className="bg-white p-6 rounded-lg shadow border border-[#e3d9d3]">
        <h2 className="text-xl font-semibold mb-4">
          Динаміка доходів / витрат
        </h2>

        {lineData.length === 0 ? (
          <p className="text-[#8f837d]">Немає даних</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e7dad3" />
              <XAxis dataKey="date" stroke="#6d5a54" />
              <YAxis stroke="#6d5a54" />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="income"
                stroke="#8cbf63"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="expense"
                stroke="#d88b6b"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* PIE CHART */}
      <div className="bg-white p-6 rounded-lg shadow border border-[#e3d9d3]">
        <h2 className="text-xl font-semibold mb-4">
          Розподіл витрат по категоріях
        </h2>

        {pieData.length === 0 ? (
          <p className="text-sm text-[#8f837d]">
            Немає даних для відображення
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                outerRadius={120}
                fill="#c49b86"
                label
              >
                {pieData.map((_item: any, index: number) => (
                  <Cell
                    key={index}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

// ------------------------
// CARD COMPONENT
// ------------------------
function StatCard({
  title,
  value,
  color,
}: {
  title: string;
  value: string | number;
  color: string;
}) {
  return (
    <div
      className="p-6 rounded-lg shadow bg-white border border-[#e3d9d3]"
      style={{ borderLeft: `6px solid ${color}` }}
    >
      <p className="text-sm text-[#7b6d68]">{title}</p>
      <p className="text-2xl font-semibold mt-1">{value}</p>
    </div>
  );
}
