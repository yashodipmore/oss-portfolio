# Yashodip More

[Portfolio](https://yashodipmore.github.io/oss-portfolio/) · [Contribution archive](https://yashodipmore.github.io/oss-portfolio/contributions/)

Engineering experience, projects, and a searchable archive of public GitHub work. Built with the Next.js App Router, React, and Three.js. The scroll-driven workstation is modeled in Blender. Fonts, icons, owner avatars, and the activity snapshot are served from the repository.

## Two-year activity review

From 31 December 2024 through 31 December 2026 UTC, Yashodip opened 35 PRs and 32 issues across 23 public repositories. Of the PRs, 17 merged, 13 closed without a merge, and 5 were open at collection time. Of the issues, 14 were closed and 18 were open.

| Project | Selected merged work |
| --- | --- |
| Gemini CLI | [Enable deprecated settings removal by default](https://github.com/google-gemini/gemini-cli/pull/20682) |
| LangChain | [Preserve the caller’s process group](https://github.com/langchain-ai/langchain/pull/36359) and [fix package Makefile paths](https://github.com/langchain-ai/langchain/pull/36333) |
| RISC-V ISA Manual | [Correct privileged navigation labels](https://github.com/riscv/riscv-isa-manual/pull/2797) |

The [dataset](public/data/activity.json) includes the original GitHub URLs, author, creation time, closing time, and merge time. Records are selected by their creation date and classified by their state at collection. GitHub also returned six Copilot-authored PRs. The archive lists them separately. GitHub records [Gemini CLI PR #20604](https://github.com/google-gemini/gemini-cli/pull/20604) as closed without a merge.

## Repository breakdown

| Repository | Merged PRs | Closed PRs | Open PRs | Closed issues | Open issues |
| --- | ---: | ---: | ---: | ---: | ---: |
| [google-gemini/gemini-cli](https://github.com/google-gemini/gemini-cli) | 1 | 5 | 0 | 5 | 0 |
| [kumavatkomal/Bookify](https://github.com/kumavatkomal/Bookify) | 7 | 0 | 2 | 0 | 0 |
| [langchain-ai/langchain](https://github.com/langchain-ai/langchain) | 2 | 0 | 0 | 2 | 1 |
| [seetadev/Govt-billing-solution-MVP](https://github.com/seetadev/Govt-billing-solution-MVP) | 0 | 3 | 0 | 0 | 2 |
| [microsoft/copilot-sdk](https://github.com/microsoft/copilot-sdk) | 0 | 0 | 0 | 0 | 4 |
| [Shahid6174/QBC](https://github.com/Shahid6174/QBC) | 0 | 0 | 0 | 2 | 2 |
| [riscv/riscv-isa-manual](https://github.com/riscv/riscv-isa-manual) | 1 | 0 | 0 | 1 | 1 |
| [yashodipmore/copilot-sdk](https://github.com/yashodipmore/copilot-sdk) | 0 | 0 | 3 | 0 | 0 |
| [yashodipmore/Govt-Billing-Solution-MVP-InAppPurchase](https://github.com/yashodipmore/Govt-Billing-Solution-MVP-InAppPurchase) | 0 | 0 | 0 | 0 | 3 |
| [yashodipmore/Reimbursement_management_Sarthak](https://github.com/yashodipmore/Reimbursement_management_Sarthak) | 3 | 0 | 0 | 0 | 0 |
| [anomalyco/opencode](https://github.com/anomalyco/opencode) | 0 | 0 | 0 | 1 | 1 |
| [kumavatkomal/Komal-Portfolio](https://github.com/kumavatkomal/Komal-Portfolio) | 1 | 1 | 0 | 0 | 0 |
| [processing/p5.js-web-editor](https://github.com/processing/p5.js-web-editor) | 0 | 0 | 0 | 2 | 0 |
| [seetadev/GovtInvoice](https://github.com/seetadev/GovtInvoice) | 0 | 1 | 0 | 0 | 1 |
| [AOSSIE-Org/OpenPeerChat-flutter](https://github.com/AOSSIE-Org/OpenPeerChat-flutter) | 0 | 0 | 0 | 1 | 0 |
| [layer5io/sistent](https://github.com/layer5io/sistent) | 0 | 1 | 0 | 0 | 0 |
| [openclaw/openclaw](https://github.com/openclaw/openclaw) | 0 | 0 | 0 | 0 | 1 |
| [processing/processing-website](https://github.com/processing/processing-website) | 0 | 1 | 0 | 0 | 0 |
| [Tejaspatil1175/TESCO](https://github.com/Tejaspatil1175/TESCO) | 0 | 1 | 0 | 0 | 0 |
| [yashodipmore/Govt_Billing_Solution_MVP](https://github.com/yashodipmore/Govt_Billing_Solution_MVP) | 0 | 0 | 0 | 0 | 1 |
| [yashodipmore/Nokia-Challenge_Sarthak](https://github.com/yashodipmore/Nokia-Challenge_Sarthak) | 0 | 0 | 0 | 0 | 1 |
| [yashodipmore/patchloom-mcp](https://github.com/yashodipmore/patchloom-mcp) | 1 | 0 | 0 | 0 | 0 |
| [yashodipmore/Portfolio](https://github.com/yashodipmore/Portfolio) | 1 | 0 | 0 | 0 | 0 |

## Workstation and activity

Editable Blender scenes are in `tools/workstation.blend` and `tools/archive-disk.blend`. Its GLB and studio render are served from `public/models/`. Drag or use the rotation button to inspect the model. Scroll through Experience and Projects to rotate the models. Reduced-motion visitors see the Blender render. The annual chart shows monthly totals for public commits, repository creation, issues, pull requests and reviews.

## Development

Run `npm ci` and `npm run dev`. For GitHub Pages run `npm run build:pages` and inspect the export in `out/`. Run `npm run deploy:pages` to build and publish the export to the configured `gh-pages` branch.

To refresh the public dataset, run `python3 tools/refresh.py` with an authenticated GitHub CLI available as `gh`, or set `GH_BIN` to its path. The script queries the rolling two-year window and checks pagination before replacing the snapshot. Update this dated review separately when refreshing.

The professional history comes from Yashodip’s CV. Repository owner avatars come from the corresponding GitHub profiles. Interface icons come from Lucide. The GitHub mark identifies GitHub links. Font and icon licenses are included under `public/assets/`.
