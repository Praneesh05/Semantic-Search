import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { TrendingUp, FileText, Star } from "lucide-react";

const Dashboard = () => {
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("jwt_token");
        const res = await fetch("http://127.0.0.1:8000/history", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const data = await res.json();
        const hist: any[] = Array.isArray(data.history) ? data.history : [];

        const formatted = hist.map((item: any) => ({
          query: item.query,
          score: item.results_count || 0,
          date: item.timestamp ? new Date(item.timestamp).toLocaleDateString() : "",
          fullDate: item.timestamp ? new Date(item.timestamp).toLocaleString() : "",
        }));

        setActivity(formatted);
      } catch (err) {
        console.error("Error fetching history:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <p className="p-6">Loading dashboard...</p>;

  const totalQueries = activity.length;
  const avgScore =
    totalQueries > 0
      ? (
          activity.reduce((a, b) => a + (b.score || 0), 0) / totalQueries
        ).toFixed(2)
      : 0;

  const topicCounts: Record<string, number> = {};
  activity.forEach((a) => {
    topicCounts[a.query] = (topicCounts[a.query] || 0) + 1;
  });
  const mostFrequentTopic =
    Object.entries(topicCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";

  return (
    <div className="p-6 grid gap-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4">
          <FileText className="w-10 h-10 text-blue-500" />
          <div>
            <p className="text-sm text-slate-500">Total Queries</p>
            <h2 className="text-2xl font-bold">{totalQueries}</h2>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4">
          <Star className="w-10 h-10 text-yellow-500" />
          <div>
            <p className="text-sm text-slate-500">Avg Score</p>
            <h2 className="text-2xl font-bold">{avgScore}</h2>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4">
          <TrendingUp className="w-10 h-10 text-green-500" />
          <div>
            <p className="text-sm text-slate-500">Most Frequent Topic</p>
            <h2 className="text-lg font-semibold">{mostFrequentTopic}</h2>
          </div>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Query Scores Over Time</h3>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={activity}>
            <defs>
              {/* Gradient for prettier bars */}
              <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.9} />
                <stop offset="95%" stopColor="#60a5fa" stopOpacity={0.6} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                borderRadius: "8px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
              }}
              labelFormatter={(label, payload: any) =>
                payload?.[0]?.payload?.fullDate || label
              }
            />
            <Legend />
            <Bar
              dataKey="score"
              fill="url(#colorScore)"
              radius={[6, 6, 0, 0]}
              barSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    
      {/* Recent Queries */}
      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Recent Queries</h3>
        <ul className="space-y-2">
          {activity.slice(0, 5).map((a, i) => (
            <li
              key={i}
              className="flex justify-between items-center border-b border-slate-100 pb-2"
            >
              <span className="text-slate-700">
                {a.fullDate} — {""}
                <span className="font-medium text-blue-600">{a.query}</span>
              </span>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                {a.score}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;
