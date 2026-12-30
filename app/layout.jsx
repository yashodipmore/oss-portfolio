import Link from "next/link";
import BackgroundMusic from "./BackgroundMusic";
import { ArrowUpRight } from "lucide-react";
import { asset } from "./paths";
import "./style.css";

export const metadata = {
  title: "Yashodip More — Software Engineer",
  description:
    "Engineering portfolio and verified open-source work by Yashodip More.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href={asset("mark.svg")} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header>
          <div className="wrap nav">
            <Link href="/" className="brand">
              <b>
                ym<span>.</span>
              </b>{" "}
              Yashodip More
            </Link>
            <nav>
              <Link href="/contributions/">Contributions</Link>
              <Link href="/#experience">Experience</Link>
              <Link href="/#projects">Projects</Link>
            </nav>
            <BackgroundMusic src={asset("audio/background.mp3")} />
            <a className="github" href="https://github.com/yashodipmore">
              GitHub <ArrowUpRight size={16} />
            </a>
          </div>
        </header>
        {children}
        <footer className="wrap">
          <Link href="/" className="brand">
            Yashodip More<span>.</span>
          </Link>
          <a href="https://www.linkedin.com/in/yashodipmore22/">LinkedIn ↗</a>
          <a href="https://github.com/yashodipmore">GitHub ↗</a>
        </footer>
      </body>
    </html>
  );
}
