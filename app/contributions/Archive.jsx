"use client";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Search,
  GitMerge,
  CircleDot,
  GitPullRequest,
} from "lucide-react";
import data from "../../public/data/activity.json";
import { asset } from "../paths";
const repos = [...new Set(data.rows.map((r) => r.repo))].sort();
export default function Archive() {
  const [filters, set] = useState({ kind: "", state: "", repo: "", q: "" });
  useEffect(() => {
    function read() {
      const p = new URLSearchParams(location.search);
      set(
        Object.fromEntries(
          ["kind", "state", "repo", "q"].map((k) => [k, p.get(k) || ""]),
        ),
      );
    }
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  function change(next) {
    set(next);
    const url = new URL(location.href);
    url.search = "";
    Object.entries(next).forEach(([k, v]) => {
      if (v) url.searchParams.set(k, v);
    });
    history.replaceState(null, "", url);
  }
  const rows = data.rows.filter(
    (r) =>
      (!filters.kind || r.kind === filters.kind) &&
      (!filters.state || r.state === filters.state) &&
      (!filters.repo || r.repo === filters.repo) &&
      [r.repo, r.title, "#" + r.number]
        .join(" ")
        .toLowerCase()
        .includes(filters.q.trim().toLowerCase()),
  );
  return (
    <>
      <div className="filters">
        <label>
          <Search size={15} /> Search
          <input
            value={filters.q}
            placeholder="Title, repo or #…"
            onChange={(e) => change({ ...filters, q: e.target.value })}
          />
        </label>
        {[
          [
            "kind",
            "Type",
            [
              ["pr", "Pull requests"],
              ["issue", "Issues"],
            ],
          ],
          ["state", "Status", ["merged", "open", "closed"].map((s) => [s, s])],
          ["repo", "Repository", repos.map((s) => [s, s])],
        ].map(([key, label, opts]) => (
          <label key={key}>
            {label}
            <select
              value={filters[key]}
              onChange={(e) => change({ ...filters, [key]: e.target.value })}
            >
              <option value="">All</option>
              {opts.map(([v, s]) => (
                <option key={v} value={v}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="result">
        <span role="status">{rows.length} records · newest first</span>
        <button
          onClick={() => change({ kind: "", state: "", repo: "", q: "" })}
        >
          Reset filters
        </button>
      </div>
      {rows.map((r) => {
        const Icon = r.merged
          ? GitMerge
          : r.kind === "pr"
            ? GitPullRequest
            : CircleDot;
        return (
          <a className="record" href={r.url} key={r.url}>
            <img
              src={asset("assets/owners/" + r.repo.split("/")[0] + ".webp")}
              alt=""
            />
            <div>
              <small>
                {r.repo} · {r.kind === "pr" ? "PR" : "Issue"} #{r.number}
              </small>
              <h3>{r.title}</h3>
              <small>
                Opened {r.created.slice(0, 10)}
                {r.closed &&
                  " · " +
                    (r.merged ? "Merged " : "Closed ") +
                    r.closed.slice(0, 10)}
              </small>
            </div>
            <b className={r.state}>
              <Icon size={14} />
              {r.state}
            </b>
          </a>
        );
      })}
      {!rows.length && <p>No matching records.</p>}
      <details>
        <summary>
          Associated Copilot-authored PRs ({data.associated.length})
        </summary>
        {data.associated.map((r) => (
          <p key={r.url}>
            <a href={r.url}>
              {r.repo} #{r.number} · {r.title} ↗
            </a>
          </p>
        ))}
      </details>
      <a href={asset("data/activity.json")} download>
        Download activity snapshot ↓
      </a>
    </>
  );
}
