"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  GitMerge,
  GitPullRequest,
  CircleDot,
} from "lucide-react";
import Link from "next/link";
import data from "../public/data/activity.json";
import { asset } from "./paths";
import "./portrait.css";

const branches = [
  ["langchain-ai/langchain", "LangChain", 208],
  ["google-gemini/gemini-cli", "Gemini CLI", 251],
  ["riscv/riscv-isa-manual", "RISC-V", 313],
  ["microsoft/copilot-sdk", "Copilot SDK", 352],
  ["anomalyco/opencode", "OpenCode", 41],
  ["processing/p5.js-web-editor", "p5.js", 140],
].map(([repo, name, angle]) => {
  const records = data.rows.filter((row) => row.repo === repo);
  const first = records.findIndex((row) => row.merged);
  return { repo, name, angle, records, first: Math.max(first, 0) };
});

function point(angle, radius) {
  const radians = (angle * Math.PI) / 180;
  return [300 + radius * Math.cos(radians), 300 + radius * Math.sin(radians)];
}

function drawBranches(canvas, selected) {
  const ctx = canvas.getContext("2d");
  const size = Math.round(
    canvas.clientWidth * Math.min(window.devicePixelRatio, 2),
  );
  canvas.width = canvas.height = size;
  ctx.scale(size / 600, size / 600);
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = "#c5c5bd";
  ctx.beginPath();
  ctx.arc(300, 300, 252, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.setLineDash([2, 6]);
  ctx.beginPath();
  ctx.arc(300, 300, 234, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.setLineDash([]);
  branches.forEach(({ angle }, branch) => {
    const active = selected === branch;
    const ink = active ? "#dc5720" : "#7d827c";
    ctx.strokeStyle = ink;
    ctx.lineWidth = active ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(...point(angle, 252));
    ctx.bezierCurveTo(
      ...point(angle, 220),
      ...point(angle + 12, 222),
      ...point(angle + 12, 183),
    );
    ctx.stroke();
  });
}

export default function ContributionPortrait() {
  const [selected, select] = useState(0);
  const [index, setIndex] = useState(branches[0].first);
  const canvas = useRef(null);
  const { records, repo, name } = branches[selected];
  const record = records[index];
  const Icon = record.merged
    ? GitMerge
    : record.kind === "issue"
      ? CircleDot
      : GitPullRequest;

  useEffect(() => {
    const observer = new ResizeObserver(() =>
      drawBranches(canvas.current, selected),
    );
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, [selected]);

  function step(offset) {
    setIndex((current) => (current + offset + records.length) % records.length);
  }

  return (
    <div className="portrait-map">
      <div
        className="orbit"
        role="group"
        aria-label="Explore contributions by repository"
      >
        <canvas aria-hidden="true" ref={canvas} />
        <img
          className="portrait"
          src={asset("assets/yashodip-sketch.webp")}
          width={1254}
          height={1254}
          fetchPriority="high"
          alt="Ink sketch of Yashodip More against an orange brushstroke"
        />
        {branches.map((branch, i) => {
          const [x, y] = point(branch.angle, 252);
          return (
            <button
              type="button"
              className="repo-node"
              key={branch.repo}
              aria-pressed={selected === i}
              aria-label={
                branch.name + ", " + branch.records.length + " contributions"
              }
              style={{ left: x / 6 + "%", top: y / 6 + "%" }}
              onClick={() => {
                select(i);
                setIndex(branch.first);
              }}
            >
              <img
                src={asset(
                  "assets/owners/" + branch.repo.split("/")[0] + ".webp",
                )}
                alt=""
              />
              <span>{branch.name}</span>
            </button>
          );
        })}
        {branches.map((branch, i) =>
          branch.records.map((item, j) => {
            const [x, y] = point(branch.angle + 9 + j * 3.6, 252);
            return (
              <button
                type="button"
                className={"dot " + item.kind}
                key={item.url}
                tabIndex={-1}
                style={{ left: x / 6 + "%", top: y / 6 + "%" }}
                aria-label={branch.name + " " + item.kind + " #" + item.number}
                aria-current={selected === i && index === j}
                data-active={selected === i}
                onClick={() => {
                  select(i);
                  setIndex(j);
                }}
              />
            );
          }),
        )}
      </div>
      <div className="trace">
        <button
          type="button"
          aria-label="Previous contribution"
          onClick={() => step(-1)}
        >
          <ChevronLeft size={18} />
        </button>
        <div aria-live="polite">
          <div className="trace-meta">
            <Link href={"/contributions/?repo=" + encodeURIComponent(repo)}>
              {name}
            </Link>
            <span className={record.state}>
              <Icon size={14} />
              {record.state}
            </span>
            <span>
              {index + 1} / {records.length}
            </span>
          </div>
          <a className="trace-title" href={record.url}>
            {record.kind === "pr" ? "PR" : "Issue"} #{record.number} ·{" "}
            {record.title}
            <ArrowUpRight size={15} />
          </a>
        </div>
        <button
          type="button"
          aria-label="Next contribution"
          onClick={() => step(1)}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
