import Archive from "./Archive";
import data from "../../public/data/activity.json";

const date = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "UTC",
});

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
        Public issues and pull requests I opened between{" "}
        {date.format(new Date(data.start))} and{" "}
        {date.format(new Date(data.end))}.
      </p>
      <Archive />
    </main>
  );
}
