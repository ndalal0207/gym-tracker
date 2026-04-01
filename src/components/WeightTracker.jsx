import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

function getStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="tooltip-date">{formatDate(label)}</p>
        <p className="tooltip-val">{payload[0].value} kg</p>
      </div>
    );
  }
  return null;
};

export default function WeightTracker() {
  const [entries, setEntries] = useState(() =>
    getStorage("gym_weight", [])
  );
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem("gym_weight", JSON.stringify(entries));
  }, [entries]);

  const addWeight = () => {
    const val = parseFloat(input);
    if (isNaN(val) || val < 20 || val > 300) {
      setError("Enter a valid weight (20–300 kg)");
      return;
    }
    setError("");
    const today = new Date().toISOString().slice(0, 10);
    // update or add today's entry
    const existing = entries.findIndex((e) => e.date === today);
    let next;
    if (existing >= 0) {
      next = entries.map((e, i) => (i === existing ? { ...e, weight: val } : e));
    } else {
      next = [...entries, { date: today, weight: val }].sort((a, b) =>
        a.date.localeCompare(b.date)
      );
    }
    setEntries(next);
    setInput("");
  };

  const chartData = entries.map((e) => ({
    date: e.date,
    weight: e.weight,
  }));

  const latest = entries[entries.length - 1];
  const first = entries[0];
  const delta =
    entries.length >= 2
      ? (latest.weight - first.weight).toFixed(1)
      : null;

  const min = entries.length
    ? Math.min(...entries.map((e) => e.weight))
    : null;
  const max = entries.length
    ? Math.max(...entries.map((e) => e.weight))
    : null;

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Weight Tracker</h2>
          <p className="card-subtitle">Log your daily weight in kg</p>
        </div>
        {latest && (
          <div className="badge">
            {latest.weight} kg
          </div>
        )}
      </div>

      {/* Input */}
      <div className="weight-input-row">
        <input
          type="number"
          step="0.1"
          min="20"
          max="300"
          placeholder="e.g. 74.5"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addWeight()}
          className="weight-input"
        />
        <button onClick={addWeight} className="btn-add">
          Log Today
        </button>
      </div>
      {error && <p className="input-error">{error}</p>}

      {/* Stats */}
      {entries.length >= 2 && (
        <div className="stats-row">
          <div className="stat">
            <span className={`stat-val ${parseFloat(delta) < 0 ? "accent" : "warning"}`}>
              {parseFloat(delta) > 0 ? "+" : ""}{delta} kg
            </span>
            <span className="stat-label">since start</span>
          </div>
          <div className="stat">
            <span className="stat-val">{min} kg</span>
            <span className="stat-label">lowest</span>
          </div>
          <div className="stat">
            <span className="stat-val">{max} kg</span>
            <span className="stat-label">highest</span>
          </div>
          <div className="stat">
            <span className="stat-val">{entries.length}</span>
            <span className="stat-label">days logged</span>
          </div>
        </div>
      )}

      {/* Chart */}
      {entries.length === 0 ? (
        <div className="empty-chart">
          <p>No data yet — log your first weight above ↑</p>
        </div>
      ) : (
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" />
              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                tick={{ fill: "#666", fontSize: 11 }}
                axisLine={{ stroke: "#222" }}
                tickLine={false}
              />
              <YAxis
                domain={["auto", "auto"]}
                tick={{ fill: "#666", fontSize: 11 }}
                axisLine={{ stroke: "#222" }}
                tickLine={false}
                unit=" kg"
              />
              <Tooltip content={<CustomTooltip />} />
              {entries.length >= 2 && (
                <ReferenceLine
                  y={first.weight}
                  stroke="#333"
                  strokeDasharray="4 4"
                  label={{ value: "Start", fill: "#555", fontSize: 10, position: "insideTopLeft" }}
                />
              )}
              <Line
                type="monotone"
                dataKey="weight"
                stroke="#4ade80"
                strokeWidth={2}
                dot={{ fill: "#4ade80", r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: "#4ade80", strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* History table */}
      {entries.length > 0 && (
        <div className="history-wrap">
          <p className="history-title">History</p>
          <div className="history-list">
            {[...entries].reverse().map((e, i) => (
              <div key={e.date} className="history-item">
                <span className="history-date">{formatDate(e.date)}</span>
                <span className="history-weight">{e.weight} kg</span>
                {i === 0 && <span className="latest-badge">latest</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
