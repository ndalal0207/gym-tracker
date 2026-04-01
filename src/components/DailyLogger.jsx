import { useState, useEffect } from "react";
import { FOOD_DB } from "../data.js";

const TODAY = new Date().toISOString().slice(0, 10);

function getStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function DailyLogger() {
  const [logs, setLogs] = useState(() => getStorage("gym_macro_logs", {}));
  const [customFoods, setCustomFoods] = useState(() => getStorage("gym_custom_foods", []));

  // Targets based on the goal of reaching 75kg
  const [targets, setTargets] = useState(() => getStorage("gym_targets", { cal: 2600, pro: 150 }));

  // Form State
  const [selectedFoodId, setSelectedFoodId] = useState("");
  const [entryQty, setEntryQty] = useState("");
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [isEditingTargets, setIsEditingTargets] = useState(false);

  // Custom Food Form
  const [customName, setCustomName] = useState("");
  const [customUnit, setCustomUnit] = useState("");
  const [customBaseQty, setCustomBaseQty] = useState("");
  const [customCal, setCustomCal] = useState("");
  const [customPro, setCustomPro] = useState("");

  const allFoods = [...FOOD_DB, ...customFoods];
  const todaysLogs = logs[TODAY] || [];

  useEffect(() => {
    localStorage.setItem("gym_macro_logs", JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem("gym_custom_foods", JSON.stringify(customFoods));
  }, [customFoods]);

  useEffect(() => {
    localStorage.setItem("gym_targets", JSON.stringify(targets));
  }, [targets]);

  const addLog = () => {
    if (!selectedFoodId || !entryQty || parseFloat(entryQty) <= 0) return;
    const food = allFoods.find((f) => f.id === selectedFoodId);
    if (!food) return;

    const qty = parseFloat(entryQty);
    const ratio = qty / food.baseQty;
    const itemCal = Math.round(food.cal * ratio);
    const itemPro = Math.round(food.pro * ratio * 10) / 10;

    const newLog = {
      id: Date.now().toString(),
      foodId: food.id,
      name: food.label,
      unit: food.unit,
      qty,
      cal: itemCal,
      pro: itemPro,
      timestamp: new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
    };

    setLogs({
      ...logs,
      [TODAY]: [newLog, ...todaysLogs],
    });
    setEntryQty("");
    setSelectedFoodId("");
  };

  const removeLog = (logId) => {
    setLogs({
      ...logs,
      [TODAY]: todaysLogs.filter((l) => l.id !== logId),
    });
  };

  const addCustomFood = (e) => {
    e.preventDefault();
    if (!customName || !customUnit || !customBaseQty || customCal === "" || customPro === "") return;

    const newFood = {
      id: "custom_" + Date.now(),
      label: customName + " (Custom)",
      unit: customUnit,
      baseQty: parseFloat(customBaseQty),
      cal: parseFloat(customCal),
      pro: parseFloat(customPro),
    };

    setCustomFoods([...customFoods, newFood]);
    setShowCustomModal(false);
    setSelectedFoodId(newFood.id);
    setCustomName(""); setCustomUnit(""); setCustomBaseQty(""); setCustomCal(""); setCustomPro("");
  };

  const totalCal = todaysLogs.reduce((acc, l) => acc + l.cal, 0);
  const totalPro = todaysLogs.reduce((acc, l) => acc + l.pro, 0);

  const calProgress = Math.min(100, Math.round((totalCal / targets.cal) * 100)) || 0;
  const proProgress = Math.min(100, Math.round((totalPro / targets.pro) * 100)) || 0;

  const calDiff = targets.cal - totalCal;
  const proDiff = targets.pro - totalPro;

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Daily Macro Logger</h2>
          <p className="card-subtitle">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
          </p>
        </div>
        <button className="btn-demo" onClick={() => setIsEditingTargets(!isEditingTargets)}>
          {isEditingTargets ? "Save Goals" : "Edit Goals"}
        </button>
      </div>

      {isEditingTargets && (
        <div className="target-editor">
          <label>
            Target Kcal:
            <input
              type="number"
              value={targets.cal}
              onChange={(e) => setTargets({ ...targets, cal: Number(e.target.value) })}
            />
          </label>
          <label>
            Target P(g):
            <input
              type="number"
              value={targets.pro}
              onChange={(e) => setTargets({ ...targets, pro: Number(e.target.value) })}
            />
          </label>
        </div>
      )}

      {/* Progress Bars */}
      <div className="macro-progress">
        <div className="progress-group">
          <div className="progress-label">
            <span>Calories</span>
            <span>{totalCal} / {targets.cal}</span>
          </div>
          <div className="progress-track">
            <div className="progress-bar warning-bar" style={{ width: `${calProgress}%` }}></div>
          </div>
        </div>

        <div className="progress-group">
          <div className="progress-label">
            <span>Protein</span>
            <span>{totalPro.toFixed(1)}g / {targets.pro}g</span>
          </div>
          <div className="progress-track">
            <div className="progress-bar info-bar" style={{ width: `${proProgress}%` }}></div>
          </div>
        </div>
      </div>

      {/* Advice Panel */}
      <div className="advice-panel">
        <strong>💡 Feedback:</strong>{" "}
        {calDiff > 0 || proDiff > 0 ? (
          <span>
            You need
            {calDiff > 0 && <strong className="warning"> {Math.round(calDiff)} kcal </strong>}
            {calDiff > 0 && proDiff > 0 && " and "}
            {proDiff > 0 && <strong className="info"> {Math.round(proDiff)}g protein </strong>}
            more to hit your daily goal.
          </span>
        ) : (
          <span className="accent">💪 You have hit your goals! Good job!</span>
        )}
      </div>

      {/* Input Form */}
      <div className="add-food-strip">
        <select
          className="food-select"
          value={selectedFoodId}
          onChange={(e) => setSelectedFoodId(e.target.value)}
        >
          <option value="" disabled>-- Select Food --</option>
          {allFoods.map(f => (
            <option key={f.id} value={f.id}>{f.label}</option>
          ))}
        </select>

        {selectedFoodId ? (
          <div className="qty-wrapper">
            <input
              type="number"
              className="qty-input"
              placeholder="Qty"
              value={entryQty}
              onChange={(e) => setEntryQty(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addLog()}
            />
            <span className="unit-label">
              {allFoods.find(f => f.id === selectedFoodId)?.unit || ""}
            </span>
          </div>
        ) : (
          <button className="btn-custom" onClick={() => setShowCustomModal(!showCustomModal)}>
            + Custom Option
          </button>
        )}

        {selectedFoodId && (
          <button className="btn-add" onClick={addLog} disabled={!entryQty}>Add</button>
        )}
      </div>

      {/* Custom Food Inline Form */}
      {showCustomModal && !selectedFoodId && (
        <form className="custom-food-form" onSubmit={addCustomFood}>
          <div className="custom-row">
            <input required placeholder="Item Name (e.g. Chicken)" value={customName} onChange={(e) => setCustomName(e.target.value)} />
          </div>
          <div className="custom-row halves">
            <input required placeholder="Unit (e.g. g, piece)" value={customUnit} onChange={(e) => setCustomUnit(e.target.value)} />
            <input required type="number" step="0.1" placeholder="Base Qty (e.g. 100, 1)" value={customBaseQty} onChange={(e) => setCustomBaseQty(e.target.value)} />
          </div>
          <div className="custom-row halves">
            <input required type="number" step="0.1" placeholder="Base Calories" value={customCal} onChange={(e) => setCustomCal(e.target.value)} />
            <input required type="number" step="0.1" placeholder="Base Protein (g)" value={customPro} onChange={(e) => setCustomPro(e.target.value)} />
          </div>
          <div className="custom-actions">
            <button type="button" className="btn-custom dim" onClick={() => setShowCustomModal(false)}>Cancel</button>
            <button type="submit" className="btn-add">Save</button>
          </div>
        </form>
      )}

      {/* Today's Logs */}
      {todaysLogs.length === 0 ? (
        <div className="empty-chart">No food logged yet.</div>
      ) : (
        <div className="log-list">
          {todaysLogs.map((log) => (
            <div key={log.id} className="log-item">
              <div className="log-info">
                <div className="log-name">{log.name}</div>
                <div className="log-meta">
                  {log.qty} {log.unit} • {log.timestamp}
                </div>
              </div>
              <div className="log-macros">
                <span className="log-cal">{log.cal} kcal</span>
                <span className="log-pro">{log.pro}g pro</span>
              </div>
              <button
                className="btn-delete"
                onClick={() => removeLog(log.id)}
                title="Remove Item"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
