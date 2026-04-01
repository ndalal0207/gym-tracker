import { useState, useEffect } from "react";
import { MEAL_PLAN, TOTAL_CALORIES, TOTAL_PROTEIN } from "../data.js";

const TODAY = new Date().toISOString().slice(0, 10);

function getStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function MealChecklist() {
  const [logs, setLogs] = useState(() => getStorage("gym_logs", {}));

  useEffect(() => {
    localStorage.setItem("gym_logs", JSON.stringify(logs));
  }, [logs]);

  const checked = logs[TODAY] || [];

  const toggle = (id) => {
    const current = logs[TODAY] || [];
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    setLogs({ ...logs, [TODAY]: next });
  };

  const doneCount = checked.length;
  const totalCount = MEAL_PLAN.length;
  const progress = Math.round((doneCount / totalCount) * 100);

  const doneCalories = MEAL_PLAN.filter((m) => checked.includes(m.id)).reduce(
    (s, m) => s + m.calories,
    0
  );
  const doneProtein = MEAL_PLAN.filter((m) => checked.includes(m.id)).reduce(
    (s, m) => s + m.protein,
    0
  );

  return (
    <div className="card">
      {/* Header */}
      <div className="card-header">
        <div>
          <h2 className="card-title">Today's Meals</h2>
          <p className="card-subtitle">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </p>
        </div>
        <div className="badge">
          {doneCount}/{totalCount}
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-track">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>

      {/* Stats row */}
      <div className="stats-row">
        <div className="stat">
          <span className="stat-val">{doneCalories}</span>
          <span className="stat-label">/ {TOTAL_CALORIES} kcal</span>
        </div>
        <div className="stat">
          <span className="stat-val">{doneProtein}g</span>
          <span className="stat-label">/ {TOTAL_PROTEIN}g protein</span>
        </div>
        <div className="stat">
          <span className="stat-val accent">{progress}%</span>
          <span className="stat-label">complete</span>
        </div>
      </div>

      {/* Meal list */}
      <div className="meal-list">
        {MEAL_PLAN.map((meal) => {
          const done = checked.includes(meal.id);
          return (
            <button
              key={meal.id}
              className={`meal-item ${done ? "meal-done" : ""}`}
              onClick={() => toggle(meal.id)}
            >
              <div className={`check-circle ${done ? "checked" : ""}`}>
                {done && (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path
                      d="M2 6l3 3 5-5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
              <div className="meal-info">
                <div className="meal-top">
                  <span className="meal-label">{meal.label}</span>
                  <span className="meal-time">{meal.time}</span>
                </div>
                <p className="meal-items">{meal.items}</p>
                <div className="meal-macros">
                  <span>{meal.calories} kcal</span>
                  <span className="dot">·</span>
                  <span>{meal.protein}g protein</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
