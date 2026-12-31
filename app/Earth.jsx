"use client";

import { useEffect, useRef } from "react";
import { asset } from "./paths";

const radians = Math.PI / 180;
const latitude = 24 * radians;
const sinLat = Math.sin(latitude);
const cosLat = Math.cos(latitude);

// Sample the Natural Earth 1:110m land polygons on a near-uniform spherical grid.
function sampleLand(image) {
  const map = document.createElement("canvas");
  map.width = image.width;
  map.height = image.height;
  const ctx = map.getContext("2d");
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, map.width, map.height).data;
  const points = [];
  for (let lat = -88; lat < 89; lat += 1.25) {
    const phi = lat * radians;
    const count = Math.round(288 * Math.cos(phi));
    const row = Math.floor(((90 - lat) / 180) * map.height);
    for (let i = 0; i < count; i++) {
      const column = Math.floor((i / count) * map.width);
      if (!pixels[(row * map.width + column) * 4]) continue;
      const lon = (i / count - 0.5) * 2 * Math.PI;
      points.push([
        Math.cos(phi) * Math.sin(lon),
        Math.sin(phi),
        Math.cos(phi) * Math.cos(lon),
      ]);
    }
  }
  return points;
}

function drawGlobe(ctx, points, angle) {
  ctx.clearRect(0, 0, 500, 500);
  const radius = 202;
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  ctx.save();
  ctx.translate(250, 250);
  const haze = ctx.createRadialGradient(-55, -70, 10, 0, 0, radius);
  haze.addColorStop(0, "#fff9ef55");
  haze.addColorStop(1, "#c6dce645");
  ctx.fillStyle = haze;
  ctx.strokeStyle = "#7694a34a";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  function project(x, y, z) {
    const forward = z * cos + x * sin;
    return [
      (x * cos - z * sin) * radius,
      (forward * sinLat - y * cosLat) * radius,
      forward * cosLat + y * sinLat,
    ];
  }

  // Dotted latitude and longitude guides curve away at the horizon.
  ctx.fillStyle = "#718893";
  ctx.globalAlpha = 0.27;
  for (let lat = -75; lat <= 75; lat += 3) {
    const phi = lat * radians;
    const step = lat % 15 === 0 ? 2 : 15;
    for (let lon = -180; lon < 180; lon += step) {
      const lambda = lon * radians;
      const [x, y, depth] = project(
        Math.cos(phi) * Math.sin(lambda),
        Math.sin(phi),
        Math.cos(phi) * Math.cos(lambda),
      );
      if (depth > 0) ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.fillStyle = "#315b70";
  for (const point of points) {
    const [x, y, depth] = project(...point);
    if (depth <= 0) continue;
    ctx.globalAlpha = 0.3 + 0.55 * depth;
    ctx.beginPath();
    ctx.arc(x, y, 1.15 + 0.5 * depth, 0, Math.PI * 2);
    ctx.fill();
  }

  const phi = 28.46 * radians;
  const lambda = 77.03 * radians;
  const [x, y, depth] = project(
    Math.cos(phi) * Math.sin(lambda),
    Math.sin(phi),
    Math.cos(phi) * Math.cos(lambda),
  );
  if (depth > 0) {
    ctx.globalAlpha = 1;
    for (const [size, color] of [
      [14, "#f66b2833"],
      [7, "#fff"],
      [4.5, "#e65b20"],
    ]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export default function Earth() {
  const field = useRef(null);
  useEffect(() => {
    const canvas = field.current;
    const ctx = canvas.getContext("2d");
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const image = new Image();
    let points;
    let frame = 0;
    let previousTurn;
    function render() {
      frame = 0;
      if (!points) return;
      const turn = media.matches
        ? 0
        : Math.min(1, Math.max(0, window.scrollY / 650));
      if (turn === previousTurn) return;
      previousTurn = turn;
      drawGlobe(ctx, points, (35 + 120 * turn) * radians);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    image.onload = () => {
      points = sampleLand(image);
      schedule();
    };
    image.src = asset("assets/earth-land.png");
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    window.addEventListener("scroll", schedule, { passive: true });
    media.addEventListener("change", schedule);
    return () => {
      image.onload = null;
      window.removeEventListener("scroll", schedule);
      media.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="earth" aria-hidden="true">
      <canvas ref={field} width={1000} height={1000} />
    </div>
  );
}
