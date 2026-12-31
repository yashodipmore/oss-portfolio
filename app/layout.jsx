import Link from "next/link";
import Header from "./Header";
import BackgroundMusic from "./BackgroundMusic";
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
        <Header />
        <BackgroundMusic src={asset("audio/background.mp3")} />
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
