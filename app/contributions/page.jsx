import Archive from "./Archive";
export const metadata = { title: "Contribution archive — Yashodip More" };
export default function Page() {
  return (
    <main id="main" className="wrap archive">
      <p className="kicker">
        <i /> OPEN SOURCE
      </p>
      <h1>
        Contribution archive<span>.</span>
      </h1>
      <p className="lead">
        Public issues and pull requests I opened between 29 December 2024 and 29
        December 2026.
      </p>
      <Archive />
    </main>
  );
}
