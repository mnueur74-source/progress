"use client"
import React, { useEffect, useMemo, useState } from "react";


const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const shiftDate = (date, amount) => {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + amount);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const starterHabits = [
  { id: 1, name: "Wake up early", emoji: "☀️", color: "#F2B84B", logs: {} },
  { id: 2, name: "Drink 2L water", emoji: "💧", color: "#69A9E9", logs: {} },
  { id: 3, name: "Exercise", emoji: "🏃", color: "#E68B73", logs: {} },
  { id: 4, name: "Read 20 minutes", emoji: "📖", color: "#9C89D9", logs: {} },
  { id: 5, name: "Study / Learn", emoji: "🧠", color: "#65B99B", logs: {} },
  { id: 6, name: "Sleep on time", emoji: "🌙", color: "#8A91C9", logs: {} },
];

const loadHabits = () => {
  try {
    const saved = localStorage.getItem("daily-routine-v1");
    return saved ? JSON.parse(saved) : starterHabits;
  } catch {
    return starterHabits;
  }
};

const dateLabel = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

function App() {
  const [habits, setHabits] = useState(loadHabits);
  const [selectedDate, setSelectedDate] = useState(today);
  const [newHabit, setNewHabit] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    localStorage.setItem("daily-routine-v1", JSON.stringify(habits));
  }, [habits]);

  const completed = habits.filter(h => h.logs[selectedDate]).length;
  const total = habits.length;
  const percentage = total ? Math.round(completed / total * 100) : 0;

  const week = useMemo(() =>
    Array.from({ length: 7 }, (_, i) => {
      const date = shiftDate(today(), i - 6);
      const done = habits.filter(h => h.logs[date]).length;
      return {
        date,
        day: new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
          weekday: "short",
        }),
        value: habits.length ? Math.round(done / habits.length * 100) : 0,
      };
    }), [habits]);

  const month = useMemo(() =>
    Array.from({ length: 28 }, (_, i) => {
      const date = shiftDate(today(), i - 27);
      const done = habits.filter(h => h.logs[date]).length;
      return {
        date,
        value: habits.length ? done / habits.length : 0,
      };
    }), [habits]);

  const streak = useMemo(() => {
    let count = 0;
    let date = today();

    while (true) {
      const hasActivity = habits.some(h => h.logs[date]);
      if (!hasActivity) break;
      count++;
      date = shiftDate(date, -1);
    }
    return count;
  }, [habits]);

  const toggleHabit = (id) => {
    setHabits(prev => prev.map(h => {
      if (h.id !== id) return h;
      return {
        ...h,
        logs: {
          ...h.logs,
          [selectedDate]: !h.logs[selectedDate],
        },
      };
    }));
  };

  const addHabit = (e) => {
    e.preventDefault();
    if (!newHabit.trim()) return;

    const colors = ["#E68B73", "#69A9E9", "#9C89D9", "#65B99B", "#F2B84B"];
    setHabits(prev => [
      ...prev,
      {
        id: Date.now(),
        name: newHabit.trim(),
        emoji: "✨",
        color: colors[prev.length % colors.length],
        logs: {},
      },
    ]);
    setNewHabit("");
    setShowAdd(false);
  };

  const deleteHabit = (id) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  };

  const circumference = 2 * Math.PI * 49;

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">✳</div>
          <span>DAYFLOW</span>
        </div>
        <div className="today-pill">● YOUR PERSONAL SPACE</div>
      </header>

      <section className="welcome">
        <div>
          <p className="eyebrow">YOUR DAILY RESET</p>
          <h1>Make today <span>count.</span></h1>
          <p className="subtext">
            Small steps every day lead to big changes.
          </p>
        </div>
        <div className="date-display">
          <span>{new Date().toLocaleDateString("en-US", { month: "long" })}</span>
          <strong>{new Date().getDate()}</strong>
          <span>{new Date().toLocaleDateString("en-US", { weekday: "long" })}</span>
        </div>
      </section>

      <section className="stats-grid">
        <div className="card progress-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">TODAY'S PROGRESS</p>
              <h2>Daily overview</h2>
            </div>
            <span className="live-dot">LIVE</span>
          </div>

          <div className="progress-content">
            <div className="ring-wrap">
              <svg viewBox="0 0 120 120" className="progress-ring">
                <circle cx="60" cy="60" r="49" className="ring-bg" />
                <circle
                  cx="60" cy="60" r="49"
                  className="ring-fill"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - percentage / 100)}
                />
              </svg>
              <div className="ring-label">
                <strong>{percentage}%</strong>
                <span>completed</span>
              </div>
            </div>
            <div className="progress-details">
              <div className="big-number">{completed}<span>/{total}</span></div>
              <p>Habits completed</p>
              <div className="mini-progress">
                <div style={{ width: `${percentage}%` }} />
              </div>
              <p className="encouragement">
                {percentage === 100 ? "Amazing! You did it!" :
                  percentage >= 50 ? "You're doing great. Keep going!" :
                  "Every little step matters."}
              </p>
            </div>
          </div>
        </div>

        <div className="card streak-card">
          <div className="streak-icon">🔥</div>
          <p className="eyebrow">CURRENT STREAK</p>
          <div className="streak-number">{streak}<span> days</span></div>
          <p className="muted">Days with at least one completed habit in a row.</p>
          <div className="streak-decoration">✦ ✦ ✦ ✦ ✦</div>
        </div>
      </section>

      <section className="card routine-card">
        <div className="routine-header">
          <div>
            <p className="eyebrow">BUILD YOUR CONSISTENCY</p>
            <h2>Daily routine</h2>
            <p className="muted">One check at a time. You've got this.</p>
          </div>
          <button className="add-button" onClick={() => setShowAdd(!showAdd)}>
            + <span>Add habit</span>
          </button>
        </div>

        <div className="date-nav">
          <button onClick={() => setSelectedDate(d => shiftDate(d, -1))}>←</button>
          <strong>{selectedDate === today() ? "Today" : dateLabel(selectedDate)}</strong>
          <button
            disabled={selectedDate === today()}
            onClick={() => setSelectedDate(d => shiftDate(d, 1))}
          >→</button>
        </div>

        {showAdd && (
          <form className="add-form" onSubmit={addHabit}>
            <input
              autoFocus
              value={newHabit}
              onChange={e => setNewHabit(e.target.value)}
              placeholder="What habit do you want to build?"
              maxLength={45}
            />
            <button type="submit">Add</button>
          </form>
        )}

        <div className="habit-list">
          {habits.length === 0 && (
            <p className="empty">No habits yet. Add your first one!</p>
          )}
          {habits.map(habit => {
            const done = !!habit.logs[selectedDate];
            return (
              <div className={`habit-row ${done ? "is-done" : ""}`} key={habit.id}>
                <div className="habit-color" style={{ background: habit.color }} />
                <div className="habit-emoji">{habit.emoji}</div>
                <div className="habit-info">
                  <strong>{habit.name}</strong>
                  <span>{done ? "Completed ✓" : "Not completed yet"}</span>
                </div>
                <button
                  className={`check-button ${done ? "checked" : ""}`}
                  onClick={() => toggleHabit(habit.id)}
                  aria-label={`Mark ${habit.name} ${done ? "incomplete" : "complete"}`}
                >
                  {done ? "✓" : ""}
                </button>
                <button
                  className="delete-button"
                  onClick={() => deleteHabit(habit.id)}
                  aria-label={`Delete ${habit.name}`}
                  title="Delete habit"
                >×</button>
              </div>
            );
          })}
        </div>

        <div className="routine-footer">
          <span>{completed} of {total} completed</span>
          <span>{percentage}% done</span>
        </div>
      </section>

      <section className="analytics-grid">
        <div className="card chart-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">YOUR CONSISTENCY</p>
              <h2>Weekly progress</h2>
            </div>
            <span className="chart-tag">LAST 7 DAYS</span>
          </div>
          <div className="bar-chart">
            {week.map(item => (
              <div className="bar-column" key={item.date}>
                <span className="bar-value">{item.value}%</span>
                <div className="bar-track">
                  <div
                    className="bar"
                    style={{ height: `${Math.max(item.value, 3)}%` }}
                  />
                </div>
                <span className="bar-day">{item.day}</span>
              </div>
            ))}
          </div>
          <p className="chart-note">Daily completion rate across all your habits.</p>
        </div>

        <div className="card heatmap-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE BIG PICTURE</p>
              <h2>Activity map</h2>
            </div>
            <span className="chart-tag">28 DAYS</span>
          </div>
          <div className="heatmap">
            {month.map(item => (
              <div
                key={item.date}
                className="heat-cell"
                title={`${item.date}: ${Math.round(item.value * 100)}%`}
                style={{
                  background: item.value === 0 ? "#F0F0F0" :
                    item.value < 0.5 ? "#C9E4D8" :
                    item.value < 1 ? "#83C5A9" : "#348E6B"
                }}
              />
            ))}
          </div>
          <div className="heatmap-legend">
            <span>Less</span>
            <i style={{ background: "#F0F0F0" }} />
            <i style={{ background: "#C9E4D8" }} />
            <i style={{ background: "#83C5A9" }} />
            <i style={{ background: "#348E6B" }} />
            <span>More</span>
          </div>
          <p className="chart-note">Each square represents one day of activity.</p>
        </div>
      </section>

      <footer className="footer">
        <span>DAYFLOW ✳</span>
        <p>Progress, not perfection.</p>
      </footer>
    </main>
  );
}

export default App;
