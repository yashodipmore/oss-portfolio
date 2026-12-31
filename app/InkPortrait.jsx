"use client";

import { useRef } from "react";
import { asset } from "./paths";

// Short strokes follow the rim of the painted circle, leaving the face clear.
const strokes = Array.from({ length: 72 }, (_, i) => {
  const angle = (i * 137.508 * Math.PI) / 180;
  const radius = 44 + 4 * Math.sin(i * 4.1);
  return {
    left: (50 + radius * Math.cos(angle)).toFixed(2) + "%",
    top: (46 + radius * Math.sin(angle)).toFixed(2) + "%",
    "--angle": angle.toFixed(4) + "rad",
    "--length": 2 + (i % 6) * 1.6 + "px",
    "--travel": 5 + (i % 7) * 2.5 + "px",
  };
});

export default function InkPortrait() {
  const print = useRef(null);

  function move(event) {
    if (event.pointerType === "touch" && !event.buttons) return;
    const surface = print.current;
    const bounds = surface.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    surface.style.setProperty("--offset-x", -x * 20 + "px");
    surface.style.setProperty("--offset-y", -y * 20 + "px");
    surface.style.setProperty("--tilt-x", -y * 16 + "deg");
    surface.style.setProperty("--tilt-y", x * 18 + "deg");
    surface.style.setProperty("--light-x", (x + 0.5) * 100 + "%");
    surface.style.setProperty("--light-y", (y + 0.5) * 100 + "%");
    surface.dataset.active = "true";
  }

  function reset() {
    const surface = print.current;
    surface.dataset.active = "false";
    surface.style.removeProperty("--offset-x");
    surface.style.removeProperty("--offset-y");
    surface.style.removeProperty("--tilt-x");
    surface.style.removeProperty("--tilt-y");
  }

  return (
    <div
      className="ink-print"
      ref={print}
      onPointerMove={move}
      onPointerDown={move}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onPointerUp={(event) => {
        if (event.pointerType !== "mouse") reset();
      }}
    >
      <div className="ink-strokes" aria-hidden="true">
        {strokes.map((style, i) => (
          <i key={i} style={style} />
        ))}
      </div>
      <div className="ink-sheet">
        <img
          className="portrait"
          src={asset("assets/yashodip-sketch.webp")}
          width={1254}
          height={1254}
          draggable={false}
          fetchPriority="high"
          alt="Ink sketch of Yashodip More against an orange brushstroke"
        />
      </div>
    </div>
  );
}
