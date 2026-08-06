import { useState } from "react";

const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAY_NAMES = ["Su","Mo","Tu","We","Th","Fr","Sa"];

export default function CalendarWidget({ activityDates = [] }) {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const activitySet = new Set(activityDates);

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const isToday = (d) =>
    d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const hasActivity = (d) => {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    return activitySet.has(key);
  };

  return (
    <div className="calendar-widget">
      <div className="calendar-header">
        <button className="calendar-nav" onClick={() => setViewDate(new Date(year, month - 1, 1))}>‹</button>
        <span className="calendar-title">{MONTH_NAMES[month]} {year}</span>
        <button className="calendar-nav" onClick={() => setViewDate(new Date(year, month + 1, 1))}>›</button>
      </div>
      <div className="calendar-grid calendar-daynames">
        {DAY_NAMES.map((d) => <span key={d}>{d}</span>)}
      </div>
      <div className="calendar-grid">
        {cells.map((d, i) => (
          <span
            key={i}
            className={`calendar-cell ${d ? "" : "empty"} ${d && isToday(d) ? "today" : ""} ${d && hasActivity(d) ? "has-activity" : ""}`}
          >
            {d || ""}
          </span>
        ))}
      </div>
    </div>
  );
}