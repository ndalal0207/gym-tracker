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
  Dot,
} from "recharts";

function getStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// Seed data: 14 days leading up to today
function generateSeedData() {
  const weights = [74.2, 73.9, 74.1, 73.7, 73.5, 73.8, 73.4, 73.1, 73.3, 72.9, 72.7, 73.0, 72.6, 72.4];
  const today = new Date();
  return weights.map((w, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (13 - i));
    return { date: d.toISOString().slice(0, 10), weight: w };
  });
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

const CustomDot = (props) => {
  const { cx, cy, index, data } = props;
  const isLast = index === data.length - 1;
  if (isLast) {
    return <circle cx={cx} cy={cy} r={5} fill="#4ade80" stroke="#080808" strokeWidth={2} />;
  }
  return <circle cx={cx} cy={cy} r={3} fill="#4ade80" opacity={0.7} />;
};

const SEED_KEY = "__gym_is_demo__";

export default function WeightTracker() {
  const [entries, setEntries] = useState(() => getStorage("gym_weight", []));
  const [isDemo, setIsDemo] = useState(() => !!getStorage(SEED_KEY, false));
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isDemo) {
      setEntries(generateSeedData());
    }
  }, [isDemo]);

  useEffect(() => {
    if (!isDemo) {
      localStorage.setItem("gym_weight", JSON.stringify(entries));
    }
  }, [entries, isDemo]);

  const loadDemo = () => {
    localStorage.setItem(SEED_KEY, JSON.stringify(true));
    setIsDemo(true);
  };

  const clearDemo = () => {
    localStorage.removeItem(SEED_KEY);
    setIsDemo(false);
    setEntries(getStorage("gym_weight", []));
  };

  const addWeight = () => {
    const val = parseFloat(input);
    if (isNaN(val) || val < 20 || val > 300) {
      setError("Enter a valid weight between 20–300 kg");
      return;
    }
    setError("");
    
    let currentEntries = entries;
    if (isDemo) {
      localStorage.removeItem(SEED_KEY);
      setIsDemo(false);
      currentEntries = getStorage("gym_weight", []);
    }

    const today = new Date().toISOString().slice(0, 10);
    const existing = currentEntries.findIndex((e) => e.date === today);
    let next;
    if (existing >= 0) {
      next = currentEntries.map((e, i) => (i === existing ? { ...e, weight: val } : e));
    } else {
      next = [...currentEntries, { date: today, weight: val }].sort((a, b) =>
        a.date.localeCompare(b.date)
      );
    }
    setEntries(next);
    setInput("");
  };

  const latest = entries[entries.length - 1];
  const first = entries[0];
  const delta =
    entries.length >= 2
      ? (latest.weight - first.weight).toFixed(1)
      : null;
  const min = entries.length ? Math.min(...entries.map((e) => e.weight)) : null;
  const max = entries.length ? Math.max(...entries.map((e) => e.weight)) : null;

  // Y axis domain with some padding
  const yMin = min ? Math.floor(min - 1) : "auto";
  const yMax = max ? Math.ceil(max + 1) : "auto";

  const chartData = entries.map((e) => ({ date: e.date, weight: e.weight }));

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Weight Tracker</h2>
          <p className="card-subtitle">Daily weight in kg</p>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {!isDemo && (
            <button className="btn-demo" onClick={loadDemo}>Load demo</button>
          )}
          {latest && <div className="badge">{latest.weight} kg</div>}
        </div>
      </div>

      {/* Demo notice */}
      {isDemo && (
        <div className="seed-notice">
          <span>📊 Showing 14-day demo data</span>
          <button className="seed-clear" onClick={clearDemo}>Clear</button>
        </div>
      )}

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
          id="weight-input"
        />
        <button onClick={addWeight} className="btn-add" id="log-weight-btn">
          Log Today
        </button>
      </div>
      {error && <p className="input-error">{error}</p>}

      {/* Stats */}
      {entries.length >= 2 && (
        <div className="stats-row">
          <div className="stat">
            <span className={`stat-val ${parseFloat(delta) <= 0 ? "accent" : "warning"}`}>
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
          <p>No data — log your first weight above ↑</p>
        </div>
      ) : (
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 8, right: 12, bottom: 0, left: -10 }}>
              <defs>
                <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#4ade80" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#4ade80" stopOpacity={1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                tick={{ fill: "#555", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[yMin, yMax]}
                tick={{ fill: "#555", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                unit="kg"
                width={42}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#2a2a2a", strokeWidth: 1 }} />
              {entries.length >= 2 && (
                <ReferenceLine
                  y={first.weight}
                  stroke="#2a2a2a"
                  strokeDasharray="4 4"
                />
              )}
              <Line
                type="monotone"
                dataKey="weight"
                stroke="url(#lineGrad)"
                strokeWidth={2}
                dot={<CustomDot data={chartData} />}
                activeDot={{ r: 5, fill: "#4ade80", stroke: "#080808", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* History */}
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
