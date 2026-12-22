// Limits for SCHEDULED blog runs (manual runs from the Actions tab are never blocked).
// Jack's rule (2026-12-21): only 3 blog posts go out per week, Monday to Sunday,
// Pacific time. The monthly market update counts toward the 3.
const MAX_POSTS_PER_WEEK = 3;
// Main and backup runs are 5 hours apart but GitHub can start them many hours
// late, so "already posted" is judged by elapsed time, not by the calendar date.
const MIN_HOURS_BETWEEN_POSTS = 20;

// Post ids look like "post-1797898626973" (or with a suffix): the publish time in ms.
function publishedAt(post) {
  const m = /^post-(\d{13})/.exec(post.id || "");
  return m ? Number(m[1]) : null;
}

// The Monday (YYYY-MM-DD) of the Pacific time week containing this moment.
function pacificWeek(ms) {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date(ms));
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

// Returns why a scheduled run should not publish, or null if it should.
function skipReason(posts, now = Date.now()) {
  const dated = posts.map((p) => ({ at: publishedAt(p), topic: p.topic })).filter((p) => p.at && p.at <= now);
  const thisWeek = dated.filter((p) => pacificWeek(p.at) === pacificWeek(now)).length;
  if (thisWeek >= MAX_POSTS_PER_WEEK) return `${thisWeek} posts are already live this week (limit ${MAX_POSTS_PER_WEEK})`;
  const recent = dated.some((p) => p.topic !== "market-reports" && now - p.at < MIN_HOURS_BETWEEN_POSTS * 3600000);
  if (recent) return `a post went live in the last ${MIN_HOURS_BETWEEN_POSTS} hours`;
  return null;
}

module.exports = { skipReason };
