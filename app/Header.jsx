"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import BackgroundMusic from "./BackgroundMusic";
import { asset } from "./paths";
import "./header.css";

function reflectLight(event) {
  if (event.pointerType !== "mouse") return;
  const panel = event.currentTarget;
  const bounds = panel.getBoundingClientRect();
  panel.style.setProperty("--light-x", event.clientX - bounds.left + "px");
}

export default function Header() {
  const pathname = usePathname();
  return (
    <header className="wrap nav" onPointerMove={reflectLight}>
      <Link href="/" className="brand">
        <b aria-hidden="true">YM</b>
        Yashodip More
      </Link>
      <nav aria-label="Main navigation">
        <Link
          href="/contributions/"
          aria-current={
            pathname.startsWith("/contributions") ? "page" : undefined
          }
        >
          Contributions
        </Link>
        <Link href="/#experience">Experience</Link>
        <Link href="/#projects">Projects</Link>
      </nav>
      <div className="nav-actions">
        <BackgroundMusic src={asset("audio/background.mp3")} />
        <a className="github" href="https://github.com/yashodipmore">
          GitHub <ArrowUpRight size={17} />
        </a>
      </div>
    </header>
  );
}
