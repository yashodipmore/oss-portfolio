const $ = (selector, root = document) => root.querySelector(selector);
const dateLabel = date => new Intl.DateTimeFormat("en-GB", {
  year: "numeric", month: "short", day: "numeric", timeZone: "UTC"
}).format(new Date(date));
const shortDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function link(text, url) {
  const node = element("a", "", text);
  node.href = url;
  return node;
}

function vector(tag, attrs) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

function statusBadge(row) {
  const badge = element("span", "badge " + row.state);
  const pr = row.kind === "pr";
  const symbol = row.state === "merged" ? "git-merge" : pr && row.state === "closed" ? "git-pull-request-closed"
    : pr ? "git-pull-request" : row.state === "open" ? "circle-dot" : "circle-check";
  const icon = vector("svg", { class: "icon", "aria-hidden": "true" });
  icon.append(vector("use", { href: "assets/icons.svg#" + symbol }));
  badge.append(icon, row.state[0].toUpperCase() + row.state.slice(1));
  if (pr && row.state === "closed") badge.title = "Closed without merge";
  return badge;
}

function landscape(data, year) {
  // Columns group each month into two periods. Rows group days by weekday.
  const bins = Array.from({length: 24}, () => Array(7).fill(0));
  let total = 0;
  for (const [date, types] of Object.entries(data.days)) {
    if (!date.startsWith(year)) continue;
    const day = new Date(date + "T00:00:00Z");
    const col = day.getUTCMonth() * 2 + Number(day.getUTCDate() > 15);
    const value = Object.values(types).reduce((a, b) => a + b, 0);
    bins[col][day.getUTCDay()] += value;
    total += value;
  }
  const peak = Math.max(1, ...bins.flat());
  const plot = $("#terrain-plot");
  const svg = vector("svg", {viewBox: "0 0 474 226", role: "img", "aria-label":
    total + " public contributions in " + year + ". Block heights show activity by half-month and weekday."});
  const tooltip = element("span", "plot-tooltip");
  tooltip.hidden = true;
  const palette = [
    ["#e8efe5","#d5e2d1","#c9d9c7"], ["#c9e2be","#a8c9a2","#95b99a"],
    ["#9ac999","#6ca780","#578f71"], ["#65ac82","#418762","#347256"],
    ["#35845f","#236b4c","#1d573f"]
  ];
  const point = (x, y, h = 0) => [120 + x * 14.25 - y * 13.4, 87 + x * 2.9 + y * 7.7 - h];
  const points = vertices => vertices.map(p => p.join(",")).join(" ");
  const face = (group, vertices, fill) => group.append(vector("polygon", {points: points(vertices), fill}));
  for (let c = 0; c < 24; c++) {
    for (let r = 0; r < 7; r++) {
      const value = bins[c][r];
      const ratio = Math.log1p(value) / Math.log1p(peak);
      const h = 3 + ratio * 80;
      const colors = palette[value ? Math.max(1, Math.ceil(ratio * 4)) : 0];
      const group = vector("g", {});
      const w = 0.95;
      const top = [point(c,r,h), point(c+w,r,h), point(c+w,r+w,h), point(c,r+w,h)];
      face(group, [top[3],top[2],point(c+w,r+w),point(c,r+w)], colors[1]);
      face(group, [top[1],top[2],point(c+w,r+w),point(c+w,r)], colors[2]);
      for (let z = 11; z < h - 2; z += 11) {
        group.append(vector("polyline", {points:points([point(c,r+w,z),point(c+w,r+w,z),point(c+w,r,z)]),
          fill:"none",stroke:"#173f2d","stroke-opacity":".14","stroke-width":".55"}));
      }
      face(group, top, colors[0]);
      const label = months[Math.floor(c/2)] + (c % 2 ? " 16–end" : " 1–15") + " · " + shortDays[r] + " · " + value;
      group.append(vector("title", {}));
      group.lastChild.textContent = label + " contributions";
      group.addEventListener("pointerenter", () => { tooltip.textContent = label; tooltip.hidden = false; });
      svg.append(group);
    }
  }
  for (const col of [0,6,12,18,22]) {
    const [x,y] = point(col,7.7);
    const label = vector("text", {x,y:y+10,fill:"#587060","font-size":8,"font-family":"monospace"});
    label.textContent = months[col/2].toUpperCase(); svg.append(label);
  }
  svg.addEventListener("pointerleave", () => {tooltip.hidden = true;});
  plot.replaceChildren(svg, tooltip);
  $("#chart-total").textContent = total + " public contributions";
}

function overview(data) {
  $("#metric-period").textContent = dateLabel(data.start) + " – " + dateLabel(data.end);
  const prs = data.rows.filter(row => row.kind === "pr");
  const metrics = {prs:prs.length, merged:prs.filter(row => row.state === "merged").length,
    issues:data.rows.length-prs.length, repos:new Set(data.rows.map(row => row.repo)).size};
  for (const [key, value] of Object.entries(metrics)) $(`[data-stat="${key}"]`).textContent = value;
  const select = $("#chart-year");
  const first = Number(data.start.slice(0,4)), last = Number(data.end.slice(0,4));
  for (let year = last; year >= first; year--) select.add(new Option(year,year));
  landscape(data, select.value);
  select.addEventListener("change", () => landscape(data, select.value));
}

function record(row) {
  const article = element("article", "record");
  const owner = row.repo.split("/")[0];
  const img = element("img");
  img.src = "assets/owners/" + encodeURIComponent(owner) + ".webp";
  img.alt = "";
  img.addEventListener("error", () => {img.onerror = null; img.src = "https://github.com/" + encodeURIComponent(owner) + ".png?size=64";}, {once:true});
  const info = element("div");
  const heading = element("h3");
  heading.append(link(row.title, row.url));
  const meta = element("div", "record-meta");
  meta.append(link(row.repo, "https://github.com/" + row.repo), element("span","",
    (row.kind === "pr" ? "PR" : "Issue") + " #" + row.number), element("span","","Opened " + dateLabel(row.created)));
  if (row.closed) meta.append(element("span","",(row.merged ? "Merged " : "Closed ") + dateLabel(row.merged || row.closed)));
  info.append(heading,meta); article.append(img,info,statusBadge(row));
  return article;
}

function archive(data) {
  const rows = data.rows, params = new URLSearchParams(location.search);
  const search = $("#search"), repo = $("#repository"), status = $("#state");
  for (const name of [...new Set(rows.map(row => row.repo))].sort((a,b)=>a.localeCompare(b))) repo.add(new Option(name,name));
  let kind = "all", page = 1;
  const size = 10;
  $("#range").textContent = dateLabel(data.start) + " – " + dateLabel(data.end) + " · UTC";
  const notes = Object.values(data.days).reduce((sum, types) => {
    for (const key of Object.keys(sum)) sum[key] += types[key] || 0;
    return sum;
  }, {commits:0, repositories:0, reviews:0});
  $("#activity-notes").textContent = `GitHub also recorded ${notes.commits} public commit contributions, ${notes.repositories} public repositories created, and ${notes.reviews} public PR review contributions during this window. The archive groups issues and PRs by creation date. A closed PR has no merge timestamp.`;
  for (const item of data.associated) {
    const li = element("li");
    li.append(link(item.repo + " #" + item.number + " · " + item.title, item.url));
    $("#associated").append(li);
  }

  function render(syncUrl = true) {
    for (const tab of document.querySelectorAll("[data-kind]")) tab.setAttribute("aria-pressed",String(tab.dataset.kind === kind));
    const query = search.value.trim().toLowerCase();
    const matches = rows.filter(row => (kind === "all" || kind === row.kind) && (!repo.value || row.repo === repo.value)
      && (!status.value || row.state === status.value) && (!query || (row.title+" "+row.repo+" #"+row.number).toLowerCase().includes(query)));
    const pages = Math.max(1,Math.ceil(matches.length / size));
    page = Math.max(1,Math.min(page,pages));
    $("#result-count").textContent = matches.length + (matches.length === 1 ? " record" : " records") + " · newest first";
    $("#reset").hidden = !(kind !== "all" || repo.value || status.value || query);
    const records = $("#records");
    records.replaceChildren(...matches.slice((page-1)*size,page*size).map(record));
    if (!matches.length) records.append(element("p","empty","No contributions match these filters."));
    const pagination = $("#pagination");
    pagination.replaceChildren();
    if (pages > 1) {
      for (const [label, delta] of [["Previous", -1],["Next", 1]]) {
        const button = element("button","",label);
        button.disabled = page+delta < 1 || page+delta > pages;
        button.addEventListener("click", () => { page += delta; render(); $(".results-summary").scrollIntoView({block:"start"}); });
        if (delta === 1) pagination.append(element("span","","Page " + page + " of " + pages));
        pagination.append(button);
      }
    }
    pagination.style.display = pages > 1 ? "" : "none";
    if (syncUrl) {
      const url = new URL(location.href);
      url.search = "";
      for (const [key,value] of Object.entries({kind:kind==="all"?"":kind,repo:repo.value,state:status.value,q:search.value,page:page>1?page:""}))
        if (value) url.searchParams.set(key,value);
      history.replaceState(null,"",url);
    }
  }
  kind = ["pr","issue"].includes(params.get("kind")) ? params.get("kind") : "all";
  repo.value = params.get("repo") || ""; status.value = params.get("state") || "";
  if (repo.selectedIndex < 0) repo.selectedIndex = 0;
  if (status.selectedIndex < 0) status.selectedIndex = 0;
  search.value = params.get("q") || ""; page = parseInt(params.get("page"),10) || 1;
  for (const tab of document.querySelectorAll("[data-kind]")) tab.addEventListener("click",() => {
    kind = tab.dataset.kind; page = 1; render();
  });
  for (const control of [search, repo, status]) control.addEventListener("input", () => {page = 1; render();});
  $("#reset").addEventListener("click", () => {kind="all"; page=1; search.value=""; repo.value=""; status.value=""; render();});
  render(false);
}

try {
  const response = await fetch("data/activity.json");
  if (!response.ok) throw Error("Snapshot unavailable");
  const data = await response.json();
  if ($("#terrain-plot")) overview(data);
  else archive(data);
} catch {
  const note = element("p","empty","The contribution snapshot could not be loaded. ");
  note.append(link("View activity on GitHub ↗","https://github.com/yashodipmore"));
  ($("#terrain-plot") || $("#records")).replaceChildren(note);
}
