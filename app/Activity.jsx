"use client";
import { useState } from "react";
import { Activity as Pulse } from "lucide-react";
import data from "../public/data/activity.json";
const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const years = [
  ...new Set(Object.keys(data.days).map((day) => day.slice(0, 4))),
].reverse();

export default function Activity() {
  const [year, set] = useState(years[0]);
  const bins = Array(12).fill(0);
  for (const [day, counts] of Object.entries(data.days))
    if (day.startsWith(year))
      bins[Number(day.slice(5, 7)) - 1] += Object.values(counts).reduce(
        (a, b) => a + b,
        0,
      );
  const max = Math.max(1, ...bins);
  return (
    <section className="activity section">
      <div>
        <p className="kicker">
          <Pulse size={15} /> GITHUB ACTIVITY
        </p>
        <h2>
          {bins.reduce((a, b) => a + b, 0)} contributions<span>.</span>
        </h2>
        <label>
          Activity year{" "}
          <select value={year} onChange={(e) => set(e.target.value)}>
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
        <p>
          Public commits, repositories created, issues, PRs, and reviews in the
          audit window.
        </p>
      </div>
      <div className="bars" aria-label="Monthly public contributions">
        {bins.map((n, i) => (
          <div key={i} title={months[i] + ": " + n}>
            <small>{n}</small>
            <i style={{ height: 4 + (95 * n) / max }} />
            <small>{months[i]}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
