import MealChecklist from "./components/MealChecklist.jsx";
import WeightTracker from "./components/WeightTracker.jsx";
import "./App.css";

export default function App() {
  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">GymTrack</span>
          </div>
          <p className="header-sub">Stay consistent. Stay strong.</p>
        </div>
      </header>

      <main className="main">
        <div className="grid">
          <MealChecklist />
          <WeightTracker />
        </div>
      </main>
    </div>
  );
}
