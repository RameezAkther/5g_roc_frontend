import { useEffect, useRef, useState } from "react";
import { getNodeData } from "../api";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Legend
);

export default function NodeDashboard({ city, node, onBack }) {
  const [data, setData] = useState([]);
  const containerRef = useRef(null);
  const chartRef = useRef(null);

  // ✅ Auto-refresh every 30 seconds
  useEffect(() => {
    if (!city || !node) return;

    const fetchData = () => {
      getNodeData(city, `${node}.csv`).then((res) =>
        setData(res.data.slice(-60))
      );
    };

    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [city, node]);

  // ✅ Auto resize when sidebar expands/collapses
  useEffect(() => {
    if (!containerRef.current || !chartRef.current) return;

    const observer = new ResizeObserver(() => {
      chartRef.current.resize();
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // ✅ Chart Data (COLOR CODED)
  const chartData = {
    labels: data.map((d) => d.timestamp),
    datasets: [
      {
        label: "Throughput (Mbps)",
        data: data.map((d) => d.throughput_mbps),
        borderColor: "#22c55e",
        backgroundColor: "rgba(34,197,94,0.15)",
        tension: 0.3,
        borderWidth: 2,
      },
      {
        label: "Latency (ms)",
        data: data.map((d) => d.latency_ms),
        borderColor: "#ef4444",
        backgroundColor: "rgba(239,68,68,0.15)",
        tension: 0.3,
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "top" }, // ✅ Legend enabled
      tooltip: { mode: "index", intersect: false },
    },
    interaction: {
      mode: "nearest",
      intersect: false,
    },
    scales: {
      y: { beginAtZero: true },
    },
  };

  // ✅ Latest Row
  const latest = data.at(-1);

  // ✅ Computed Insights
  const avgThroughput =
    data.reduce((a, b) => a + b.throughput_mbps, 0) / (data.length || 1);

  const avgLatency =
    data.reduce((a, b) => a + b.latency_ms, 0) / (data.length || 1);

  const congestionLevel =
    latest?.users_connected > 120 ? "High" :
    latest?.users_connected > 80 ? "Moderate" : "Low";

  return (
    <div
      ref={containerRef}
      className="bg-white rounded-xl shadow-md p-6 mt-2 overflow-hidden w-full h-full"
    >
      {/* ✅ BACK BUTTON */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-cyan-600 mb-4 hover:underline"
      >
        ← Back to Graph
      </button>

      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        {city} → {node}
      </h2>

      {/* ✅ RESPONSIVE CHART */}
      <div className="w-full h-[350px]">
        <Line ref={chartRef} data={chartData} options={chartOptions} />
      </div>

      {/* ✅ COLOR-CODED STAT CARDS */}
      {latest && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 text-center">
          <Stat label="Users" value={latest.users_connected} color="blue" />
          <Stat
            label="Packet Loss"
            value={latest.packet_loss_pct + "%"}
            color="yellow"
          />
          <Stat label="RSRP" value={latest.rsrp_dbm + " dBm"} color="purple" />
          <Stat label="Latency" value={latest.latency_ms + " ms"} color="red" />
        </div>
      )}

      {/* ✅ COMPUTED INSIGHTS */}
      {latest && (
        <div className="mt-8 bg-gray-50 rounded-xl p-5">
          <h3 className="text-lg font-semibold mb-3 text-gray-800">
            Network Insights
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <Insight
              title="Average Throughput"
              value={avgThroughput.toFixed(2) + " Mbps"}
            />
            <Insight
              title="Average Latency"
              value={avgLatency.toFixed(2) + " ms"}
            />
            <Insight
              title="Congestion Level"
              value={congestionLevel}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color }) {
  const COLORS = {
    blue: "bg-blue-100 text-blue-700",
    yellow: "bg-yellow-100 text-yellow-700",
    purple: "bg-purple-100 text-purple-700",
    red: "bg-red-100 text-red-700",
  };

  return (
    <div className={`rounded-lg p-4 ${COLORS[color]}`}>
      <p className="text-sm">{label}</p>
      <p className="text-xl font-bold mt-1">{value}</p>
    </div>
  );
}

function Insight({ title, value }) {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border">
      <p className="text-gray-500">{title}</p>
      <p className="text-lg font-bold text-gray-800 mt-1">{value}</p>
    </div>
  );
}
