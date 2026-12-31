import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  GitMerge,
  GitPullRequest,
  CircleDot,
  FolderGit2,
  Terminal,
  Network,
  PanelsTopLeft,
} from "lucide-react";
import Stage from "./Stage";
import ContributionPortrait from "./ContributionPortrait";
import Earth from "./Earth";
import "./home.css";
import Activity from "./Activity";
import data from "../public/data/activity.json";
import { asset } from "./paths";
const featured = [
  [
    "google-gemini",
    "gemini-cli",
    "Gemini CLI",
    "Enabled deprecated settings removal by default after the migration deadline.",
    20682,
  ],
  [
    "langchain-ai",
    "langchain",
    "LangChain",
    "Fixed shell middleware cleanup to preserve the caller’s shared process group.",
    36359,
  ],
  [
    "riscv",
    "riscv-isa-manual",
    "RISC-V ISA Manual",
    "Corrected the privileged architecture navigation labels in the ISA manual.",
    2797,
  ],
];
const jobs = [
  [
    "dunnhumby",
    "Software Engineer I",
    "Aug 2026 — present",
    "Helped bring the campaign management platform to six production tenants and reduced daily Cloud Run spend from $40 to $2.",
    "dunnhumby",
  ],
  [
    "dunnhumby",
    "Software Engineer Intern",
    "Feb — Jul 2026",
    "Built a Salesforce sandbox adapter and shipped React and ASP.NET features for Tesco Media & Insights.",
    "dunnhumby",
  ],
  [
    "RISC-V International",
    "LFX Mentee",
    "Sep — Nov 2025",
    "Automated the transformation of RISC-V Unified Database YAML into assembler and compiler components.",
    "riscv",
  ],
  [
    "Code For GovTech",
    "Open Source Developer",
    "Jun — Aug 2025",
    "Migrated a government billing app to Ionic React and integrated Google Play in-app purchases.",
    "CodeForGoodTech",
  ],
  [
    "Annam.AI · IIT Ropar",
    "Research Intern & Project Lead",
    "May — Jul 2025",
    "Led five developers building AgriWaste2Fuel with FastAPI and YOLOv8.",
    "annam-ai",
  ],
];
const projects = [
  [
    Network,
    "Patchloom MCP",
    "patchloom-mcp",
    "MCP tooling for reviewing contributions and publishing to GitHub.",
  ],
  [
    PanelsTopLeft,
    "RetailSync AI",
    "RetailSyncAI",
    "A natural-language retail media editor built with Fabric.js.",
  ],
  [
    Terminal,
    "Free-CLI",
    "Free-CLI",
    "A terminal coding agent with MCP tools and a live session dashboard.",
  ],
];
export default function Home() {
  const prs = data.rows.filter((r) => r.kind === "pr");
  const metrics = [
    [GitPullRequest, prs.length, "Pull requests", "?kind=pr"],
    [
      GitMerge,
      prs.filter((r) => r.merged).length,
      "Merged PRs",
      "?state=merged",
    ],
    [CircleDot, data.rows.length - prs.length, "Issues opened", "?kind=issue"],
    [
      FolderGit2,
      new Set(data.rows.map((r) => r.repo)).size,
      "Repositories",
      "",
    ],
  ];
  return (
    <main id="main" className="wrap">
      <div className="home-intro">
        <section className="hero">
          <div className="intro">
            <p className="kicker">
              <i /> SOFTWARE ENGINEER · OPEN SOURCE
            </p>
            <div className="nameplate">
              <Earth />
              <h1>
                Yashodip <br />
                <em>More.</em>
              </h1>
            </div>
            <p className="lead">
              I build cloud platforms at <strong>dunnhumby</strong> and
              contribute to developer tools like Gemini CLI and LangChain.
            </p>
            <div className="buttons">
              <Link className="primary" href="/contributions/">
                Explore contributions <ArrowRight size={17} />
              </Link>
              <a
                className="secondary"
                href="https://www.linkedin.com/in/yashodipmore22/"
              >
                LinkedIn <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="place">
              <MapPin size={14} /> Gurugram, India
            </div>
          </div>
          <ContributionPortrait />
        </section>
        <section className="metrics" aria-label="Two-year GitHub activity">
          {metrics.map(([Icon, n, label, filter]) => (
            <Link key={label} href={"/contributions/" + filter}>
              <span className="metric-icon">
                <Icon size={24} />
              </span>
              <b>{n}</b>
              <small>{label}</small>
            </Link>
          ))}
        </section>
      </div>
      <section className="section" id="work">
        <div className="sectionhead">
          <div>
            <p className="kicker">
              <i /> OPEN SOURCE
            </p>
            <h2>
              Selected contributions<span>.</span>
            </h2>
          </div>
          <Link href="/contributions/">
            Full archive <ArrowRight size={16} />
          </Link>
        </div>
        <div className="cards">
          {featured.map(([org, repo, name, desc, id]) => (
            <a
              className="card reveal"
              key={org}
              href={`https://github.com/${org}/${repo}/pull/${id}`}
            >
              <div className="cardtop">
                <img src={asset("assets/owners/" + org + ".webp")} alt="" />
                <ArrowUpRight />
              </div>
              <small>
                {org} / {repo}
              </small>
              <h3>{name}</h3>
              <p>{desc}</p>
              <div className="cardfoot">
                <b>
                  <GitMerge size={13} /> Merged
                </b>{" "}
                PR #{id}
              </div>
            </a>
          ))}
        </div>
      </section>
      <Activity />
      <section className="section columns" id="experience">
        <div>
          <p className="kicker">
            <i /> CAREER
          </p>
          <h2>
            Experience<span>.</span>
          </h2>
          <Stage disk />
        </div>
        <div>
          {jobs.map(([name, role, date, desc, logo]) => (
            <article key={role} className="job reveal">
              <img src={asset("assets/owners/" + logo + ".webp")} alt="" />
              <div>
                <small>{date}</small>
                <h3>{name}</h3>
                <strong>{role}</strong>
                <p>{desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="section" id="projects">
        <p className="kicker">
          <i /> SOFTWARE
        </p>
        <h2>
          Projects<span>.</span>
        </h2>
        <div className="project-layout">
          <Stage />
          <div className="cards">
            {projects.map(([Icon, name, repo, desc]) => (
              <a
                className="card reveal"
                key={repo}
                href={"https://github.com/yashodipmore/" + repo}
              >
                <div className="cardtop">
                  <Icon />
                  <ArrowUpRight />
                </div>
                <h3>{name}</h3>
                <p>{desc}</p>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="section credentials">
        <div>
          <small>EDUCATION</small>
          <h3>B.Tech. in Electrical Engineering</h3>
          <p>R. C. Patel Institute of Technology · May 2026</p>
        </div>
        <div>
          <small>RECOGNITION</small>
          <h3>Linux Foundation LiFT Scholar</h3>
          <p>Training & Certification Scholarship · 2026</p>
        </div>
      </section>
    </main>
  );
}
