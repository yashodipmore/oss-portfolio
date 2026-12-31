"use client";

import { useEffect, useRef } from "react";
import { asset } from "./paths";
import "./home.css";

// Each vertex is a sample along the length and width of a ribbon.
// The screen projection, twist and lighting are evaluated on the GPU.
const vertex = `
  attribute vec2 samplePoint;
  uniform float scroll;
  uniform float density;
  uniform float narrow;
  varying vec4 ink;

  void main() {
    float u = samplePoint.x;
    float v = samplePoint.y;
    float t = scroll * 10.0;
    bool filament = v > 1.0;
    if (filament) v -= 3.0;
    float phase = u * 8.0 - t;
    float twist = 4.8 * u + 1.45 * sin(phase) + t * 0.75;
    float span = (0.14 + 0.09 * cos(phase * 0.8)) * mix(1.0, 0.62, narrow);
    float depth = v * span * cos(twist);
    float height = v * span * sin(twist);
    float x = u + depth * 0.28;
    float y = 0.70 + 0.115 * sin(phase) - 0.09 * cos(13.0 * u + t)
      + height + 0.05 * sin(9.0 * v + phase) + scroll * 0.12;

    if (filament) {
      float sweep = 6.0 * u + 1.8 * t;
      x = u + 0.04 * v * sin(sweep);
      y = 0.21 - 0.10 * cos(5.0 * u - t) + 0.1 * v * cos(sweep)
        + 0.032 * sin(5.0 * v + sweep);
    }
    float warmth = smoothstep(0.25, 0.9, u + depth);
    vec3 color = mix(vec3(0.89, 0.35, 0.12), vec3(0.18, 0.39, 0.53), warmth);
    float shade = 0.5 + 0.5 * cos(phase + v * 5.0);
    float fade = 1.0 - smoothstep(0.78, 1.0, abs(v));
    float alpha = (0.22 + 0.45 * shade) * fade;
    if (filament) {
      alpha *= smoothstep(0.32, 0.84, u) * 0.65;
    }
    // Thin the ink behind the introduction and contribution caption.
    float intro = (1.0 - smoothstep(0.32, 0.46, x))
      * (1.0 - smoothstep(0.66, 0.81, y));
    float caption = smoothstep(0.46, 0.55, x) * (1.0 - smoothstep(0.87, 0.98, x))
      * (1.0 - smoothstep(0.034, 0.12, abs(y - 0.745)));
    float mobileText = max(
      1.0 - smoothstep(0.04, 0.11, abs(y - 0.78)),
      (1.0 - smoothstep(0.28, 0.42, y)) * (1.0 - smoothstep(0.78, 0.98, x))
    );
    alpha *= 1.0 - 0.82 * mix(max(intro, caption), mobileText, narrow);
    gl_Position = vec4(2.0 * x - 1.0, 1.0 - 2.0 * y, 0.0, 1.0);
    gl_PointSize = density * (1.45 + 1.7 * shade + 1.6 * depth);
    ink = vec4(color, alpha);
  }
`;

const fragment = `
  precision mediump float;
  varying vec4 ink;
  void main() {
    float distance = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(ink.rgb, ink.a * (1.0 - smoothstep(0.12, 0.5, distance)));
  }
`;

function createSurface(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const position = gl.getAttribLocation(program, "samplePoint");
  const scroll = gl.getUniformLocation(program, "scroll");
  const density = gl.getUniformLocation(program, "density");
  const narrow = gl.getUniformLocation(program, "narrow");
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(
    gl.SRC_ALPHA,
    gl.ONE_MINUS_SRC_ALPHA,
    gl.ONE,
    gl.ONE_MINUS_SRC_ALPHA,
  );
  let count = 0;

  return {
    resize(width, height, ratio) {
      const columns = Math.min(850, Math.ceil(width / 2.4));
      const rows = width < 700 ? 108 : 200;
      const strands = Math.floor(rows * 0.34);
      count = columns * (rows + strands);
      const points = new Float32Array(count * 2);
      for (let i = 0; i < count; i++) {
        points[2 * i] = ((i % columns) / columns) * 1.2 - 0.1;
        const row = Math.floor(i / columns);
        points[2 * i + 1] =
          row < rows ? (row / rows) * 2 - 1 : 2 + ((row - rows) / strands) * 2;
      }
      gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
      gl.viewport(0, 0, width * ratio, height * ratio);
      gl.uniform1f(density, ratio);
      gl.uniform1f(narrow, width <= 650 ? 1 : 0);
    },
    draw(progress) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(scroll, progress);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

function preventLoss(event) {
  event.preventDefault();
}

export default function DotField() {
  const field = useRef(null);
  useEffect(() => {
    const canvas = field.current;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: true });
    let surface = gl && createSurface(gl);
    if (!surface) {
      canvas.style.background = `url("${asset("assets/ink-waves.webp")}") center / 100% 100% no-repeat`;
      return;
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = -1;
    function draw() {
      frame = 0;
      const progress = reduced.matches
        ? 0
        : Math.max(0, Math.min(1, window.scrollY / canvas.clientHeight));
      if (!surface || progress === previous) return;
      surface.draw(progress);
      previous = progress;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function resize() {
      if (!surface) return;
      const ratio = Math.min(devicePixelRatio, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      surface.resize(width, height, ratio);
      previous = -1;
      schedule();
    }
    function restore() {
      surface = createSurface(gl);
      if (surface) resize();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener("webglcontextlost", preventLoss);
    canvas.addEventListener("webglcontextrestored", restore);
    window.addEventListener("scroll", schedule, { passive: true });
    reduced.addEventListener("change", schedule);
    return () => {
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", preventLoss);
      canvas.removeEventListener("webglcontextrestored", restore);
      window.removeEventListener("scroll", schedule);
      reduced.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
      surface?.dispose();
    };
  }, []);

  return (
    <div className="home-background" aria-hidden="true">
      <canvas ref={field} />
    </div>
  );
}
