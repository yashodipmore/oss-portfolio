"""Refresh the portfolio's public GitHub snapshot with an authenticated GitHub CLI."""
import calendar
import collections
import datetime as dt
import json
import os
from pathlib import Path
import subprocess
from urllib.parse import urlencode

ROOT = Path(__file__).resolve().parents[1]
USER = "yashodipmore"
END = dt.datetime.now(dt.timezone.utc).date()
START = END.replace(year=END.year - 2, day=min(END.day, calendar.monthrange(END.year - 2, END.month)[1]))
GH = os.environ.get("GH_BIN", "gh")


def api(*args):
    return json.loads(subprocess.check_output([GH, "api", *args]))


def authored(kind):
    query = f"author:{USER} is:public is:{kind} created:{START}..{END}"
    records = []
    page = 1
    while True:
        response = api("search/issues?" + urlencode(dict(q=query, per_page=100, page=page)))
        if response["incomplete_results"] or response["total_count"] > 1000:
            raise RuntimeError("Incomplete search. Partition the creation-date range.")
        for item in response["items"]:
            merged = item.get("pull_request", {}).get("merged_at")
            records.append(dict(author=item["user"]["login"], repo=item["repository_url"].split("/repos/")[1],
                                number=item["number"], title=item["title"].strip(),
                                url=item["html_url"], kind=kind, created=item["created_at"],
                                closed=item["closed_at"], merged=merged,
                                state="merged" if merged else item["state"]))
        if len(records) >= response["total_count"]:
            break
        page += 1
    assert len({r["url"] for r in records}) == len(records) == response["total_count"]
    return records


QUERY = """query($user:String!,$start:DateTime!,$end:DateTime!){
 user(login:$user){contributionsCollection(from:$start,to:$end){
 commitContributionsByRepository(maxRepositories:100){repository{visibility}
 contributions(first:100){pageInfo{hasNextPage} nodes{occurredAt commitCount}}}
 pullRequestReviewContributions(first:100){pageInfo{hasNextPage}
 nodes{occurredAt pullRequest{repository{visibility}}}}
 repositoryContributions(first:100){pageInfo{hasNextPage}
 nodes{occurredAt repository{visibility}}}
 }}}"""


def count_days(days, start, end):
    response = api("graphql", "-f", "query=" + QUERY, "-f", "user=" + USER,
                   "-f", f"start={start}T00:00:00Z", "-f", f"end={end}T23:59:59Z")
    group = response["data"]["user"]["contributionsCollection"]
    commits = group["commitContributionsByRepository"]
    assert len(commits) < 100
    for repo in commits:
        if repo["repository"]["visibility"] == "PUBLIC":
            assert not repo["contributions"]["pageInfo"]["hasNextPage"]
            for item in repo["contributions"]["nodes"]:
                days[item["occurredAt"][:10]]["commits"] += item["commitCount"]
    for field, key in [("pullRequestReviewContributions", "reviews"), ("repositoryContributions", "repositories")]:
        assert not group[field]["pageInfo"]["hasNextPage"]
        for item in group[field]["nodes"]:
            repo = item["pullRequest"]["repository"] if key == "reviews" else item["repository"]
            if repo and repo["visibility"] == "PUBLIC":
                days[item["occurredAt"][:10]][key] += 1


def main():
    rows = sorted(authored("pr") + authored("issue"), key=lambda item: item["created"], reverse=True)
    associated = [row for row in rows if row["author"].lower() != USER]
    rows = [row for row in rows if row["author"].lower() == USER]
    days = collections.defaultdict(collections.Counter)
    for row in rows:
        days[row["created"][:10]][row["kind"]] += 1
    start = START
    while start <= END:
        end = min(END, start + dt.timedelta(days=69))
        count_days(days, start, end)
        start = end + dt.timedelta(days=1)
    result = dict(user=USER, start=str(START), end=str(END), rows=rows, associated=associated, days=dict(sorted(days.items())))
    (ROOT / "public/data/activity.json").write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
