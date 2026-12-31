"use client";

import { useEffect, useRef } from "react";
import "./home.css";

// A stippled surface. Each column samples the same two curves at a different
// depth, so the dots gather into folds instead of forming a uniform grid.
function drawField(canvas, width, height) {
  if (!width || !height) return;
  const ratio = Math.min(window.devicePixelRatio, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  const spacing = width < 720 ? 3.6 : 3;
  const columns = Math.ceil(width / spacing);
  const rows = Math.ceil(height / spacing);
  const tau = Math.PI * 2;

  for (let col = 0; col < columns; col++) {
    const x = col / columns;
    const fold = Math.sin(tau * (x * 1.25 - 0.1));
    const crest = 0.69 + 0.085 * fold + 0.044 * Math.cos(tau * x * 2.5);
    const top = 0.13 + 0.06 * Math.cos(tau * (x + 0.1));
    const blend = Math.min(1, Math.max(0, (x - 0.4) / 0.2));
    ctx.fillStyle = `rgb(${203 - 104 * blend}, ${110 + 32 * blend}, ${55 + 101 * blend})`;
    for (let row = 0; row < rows; row++) {
      const y = row / rows;
      const depth = (y - crest) / (0.12 + 0.07 * fold);
      const upper = (y - top) / 0.08;
      const lowerBand = Math.exp(-depth * depth);
      const topBand = Math.exp(-upper * upper) * Math.max(0, x - 0.42);
      const ripple = Math.sin(24 * depth + 6 * x + 3 * Math.sin(10 * x));
      const weight = lowerBand * (0.57 + 0.43 * ripple) + topBand;
      if (weight < 0.025) continue;
      const size = 0.75 + 0.86 * weight;
      ctx.globalAlpha = weight * 0.33;
      ctx.fillRect(col * spacing, row * spacing, size, size);
    }
  }
}

export default function DotField() {
  const field = useRef(null);

  useEffect(() => {
    const canvas = field.current;
    const texture = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function update() {
      frame = 0;
      const progress = Math.min(
        1,
        Math.max(0, window.scrollY / canvas.clientHeight),
      );
      const { width, height } = canvas;
      if (!width || !height) return;
      if (reduced.matches || progress === 0) {
        ctx.drawImage(texture, 0, 0);
        return;
      }

      // Move strips of the cached dots in a wave without redrawing each dot.
      ctx.clearRect(0, 0, width, height);
      const strip = Math.max(1, Math.round(width / 360));
      for (let x = 0; x < width; x += strip) {
        const phase = (x / width) * Math.PI * 3;
        const offset =
          height *
          (0.12 * progress +
            0.035 *
              Math.sin(phase + progress * 6) *
              Math.sin(progress * Math.PI));
        ctx.drawImage(
          texture,
          x,
          0,
          strip,
          height,
          x,
          Math.round(offset),
          strip,
          height,
        );
      }
    }
    const observer = new ResizeObserver(() => {
      drawField(texture, canvas.clientWidth, canvas.clientHeight);
      canvas.width = texture.width;
      canvas.height = texture.height;
      onScroll();
    });
    observer.observe(canvas);

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    reduced.addEventListener("change", onScroll);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      reduced.removeEventListener("change", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="home-background" aria-hidden="true">
      <canvas ref={field} />
    </div>
  );
}
