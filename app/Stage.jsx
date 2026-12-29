"use client";
import { useEffect, useRef, useState } from "react";
import { MousePointer2, RotateCcw, Box } from "lucide-react";
import { asset } from "./paths";
export default function Stage({ disk = false }) {
  const filename = disk ? "archive-disk" : "workstation";
  const [motion, setMotion] = useState(false);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotion(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  const mount = useRef(null),
    turn = useRef(0),
    [live, setLive] = useState(false);
  useEffect(() => {
    const host = mount.current;
    setLive(false);
    if (!motion) return;
    let cleanup = () => {},
      disposed = false;
    async function start() {
      const T = await import("three"),
        { GLTFLoader } =
          await import("three/examples/jsm/loaders/GLTFLoader.js");
      if (disposed) return;
      const renderer = new T.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
      renderer.setClearColor(0, 0);
      const scene = new T.Scene(),
        camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 50);
      camera.position.set(5, 4.5, 9);
      camera.lookAt(0, 1.45, 0.5);
      scene.add(new T.HemisphereLight(0xfffcf0, 0x999d9f, 2.5));
      const light = new T.DirectionalLight(0xfffaf0, 2.5);
      light.position.set(-3, 7, 5);
      scene.add(light);
      const edge = new T.DirectionalLight(0xffdbbb, 1);
      edge.position.set(5, 3, -3);
      scene.add(edge);
      let model,
        frame = 0,
        x = null,
        visible = true;
      function draw() {
        frame = 0;
        if (!visible || !model || disposed) return;
        const rect = (disk ? host.closest("section") : host).getBoundingClientRect(),
          progress = Math.max(
            0,
            Math.min(
              1,
              disk
                ? (window.innerHeight - rect.top) /
                    (window.innerHeight + rect.height)
                : window.scrollY / (rect.height * 1.3),
            ),
          );
        model.rotation.y =
          turn.current + (disk ? (progress - 0.5) * 2.5 : progress * 1.35);
        model.rotation.x = progress * 0.09;
        renderer.render(scene, camera);
      }
      function schedule() {
        if (!frame) frame = requestAnimationFrame(draw);
      }
      function size() {
        const w = host.clientWidth,
          h = host.clientHeight;
        renderer.setSize(w, h);
        const half = Math.max(2.78, (3.1 * h) / w);
        camera.top = half;
        camera.bottom = -half;
        camera.right = (half * w) / h;
        camera.left = -camera.right;
        camera.updateProjectionMatrix();
        schedule();
      }
      function down(e) {
        x = e.clientX;
        host.setPointerCapture(e.pointerId);
      }
      function move(e) {
        if (x !== null) {
          turn.current += (e.clientX - x) * 0.012;
          x = e.clientX;
          schedule();
        }
      }
      function up() {
        x = null;
      }
      const observer = new ResizeObserver(size),
        vis = new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          schedule();
        });
      observer.observe(host);
      vis.observe(host);
      host.append(renderer.domElement);
      host.addEventListener("pointerdown", down);
      host.addEventListener("pointermove", move);
      host.addEventListener("lostpointercapture", up);
      window.addEventListener("scroll", schedule, { passive: true });
      host.addEventListener("rotate-model", schedule);
      function release(object) {
        object?.traverse((n) => {
          n.geometry?.dispose();
          if (n.material) n.material.dispose();
        });
      }
      cleanup = () => {
        observer.disconnect();
        vis.disconnect();
        window.removeEventListener("scroll", schedule);
        host.removeEventListener("rotate-model", schedule);
        host.removeEventListener("pointerdown", down);
        host.removeEventListener("pointermove", move);
        host.removeEventListener("lostpointercapture", up);
        cancelAnimationFrame(frame);
        release(model);
        renderer.dispose();
        renderer.domElement.remove();
      };
      const gltf = await new GLTFLoader().loadAsync(
        asset("models/" + filename + ".glb"),
      );
      if (disposed) {
        release(gltf.scene);
        return;
      }
      model = gltf.scene;
      scene.add(model);
      size();
      draw();
      setLive(true);
    }
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        start().catch(() => {
          if (!disposed) setLive(false);
        });
      },
      { rootMargin: "180px" },
    );
    near.observe(host);
    return () => {
      disposed = true;
      near.disconnect();
      cleanup();
    };
  }, [motion, disk, filename]);
  return (
    <figure className={disk ? "stage disk" : "stage"}>
      <div className="stage-label">
        <Box size={14} /> {disk ? "3.5″ ARCHIVE DISK" : "BLENDER WORKSTATION"}
      </div>
      <div className="orb" />
      <div className="ground" />
      <img
        className={"poster " + (live ? "off" : "")}
        src={asset("models/" + filename + ".png")}
        alt={
          disk
            ? "Graphite archive disk with a metal shutter and orange paper label"
            : "Ivory 3D desktop computer with a green terminal and orange keyboard accents"
        }
      />
      <div
        ref={mount}
        className="canvas"
        role="img"
        aria-label={"Interactive " + filename}
      />
      <figcaption>
        <span>
          <MousePointer2 size={13} />
          {live ? "Drag to rotate" : "Studio render"}
        </span>
        {live && (
          <button
            aria-label={"Rotate " + filename}
            onClick={() => {
              turn.current += Math.PI / 4;
              mount.current.dispatchEvent(new Event("rotate-model"));
            }}
          >
            <RotateCcw size={16} />
          </button>
        )}
      </figcaption>
    </figure>
  );
}
