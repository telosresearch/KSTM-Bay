// Keeps the launch to-do list in sync with GitHub issues.
// Run by .github/workflows/launch-tracker.yml through actions/github-script.
//
// 1. Makes one issue per task in launch/plan.json (or adopts an existing issue
//    with the same title when the task says "adopt": true).
// 2. Rewrites the pinned "Launch to-do list" issue: today's tasks, overdue
//    tasks, what's next, and the full plan with ticks for closed issues.
//
// Issues are matched to tasks by a hidden marker in the issue body, so titles
// can be edited freely. Edits made with the workflow token do not trigger
// workflows again, so there is no loop.

const fs = require('fs');
const path = require('path');

const TRACKER_LABEL = 'launch-tracker';
const TASK_LABEL = 'launch';
const OWNER_LABELS = {
  you: { name: 'owner:you', color: '0e8a16', description: 'You do this one (accounts, reviews, decisions)' },
  claude: { name: 'owner:claude', color: 'd97757', description: 'Claude builds this in a project thread' },
};
const WHO = { you: '🧑 You', claude: '🤖 Claude' };
const marker = (id) => `<!-- launch-task: ${id} -->`;
const MARKER_RE = /<!-- launch-task: (L\d+) -->/;

function todayIn(tz, now = new Date()) {
  // YYYY-MM-DD in the plan's time zone.
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

function fmtDay(iso, opts = { weekday: 'short', month: 'short', day: 'numeric' }) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-IN', { ...opts, timeZone: 'UTC' });
}

function addDays(iso, n) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function daysBetween(a, b) {
  return Math.round((new Date(`${b}T12:00:00Z`) - new Date(`${a}T12:00:00Z`)) / 86400000);
}

const BEGIN = '<!-- launch:begin -->';

function taskBody(task) {
  const steps = (task.steps || []).map((st, i) => `${i + 1}. ${st}`);
  return [
    BEGIN,
    `**Planned for:** ${fmtDay(task.date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}`,
    `**Who:** ${WHO[task.who]}`,
    '',
    `**Done when:** ${task.done}`,
    '',
    ...(steps.length ? ['### How to do it', ...steps, ''] : []),
    task.who === 'claude'
      ? '_Closes on its own when the pull request that says `Closes #<this number>` is merged._'
      : '_When you have done this, click **Close issue** below. The launch list updates by itself._',
    '',
    marker(task.id),
  ].join('\n');
}

// Replaces the plan-managed part of an issue body, keeping anything written above it.
function mergeBody(current, task) {
  const cur = current || '';
  const m = cur.match(MARKER_RE);
  if (!m) return `${cur ? `${cur}\n\n---\n` : ''}${taskBody(task)}`;
  let start = cur.indexOf(BEGIN);
  if (start < 0) start = cur.indexOf('**Planned for:**'); // bodies from the first version
  if (start < 0) start = m.index;
  const end = m.index + m[0].length;
  return cur.slice(0, start) + taskBody(task) + cur.slice(end);
}

// Pure function: builds the tracker issue body. Exported for local testing.
function renderTracker(plan, rows, today, updatedAt) {
  const total = rows.length;
  const done = rows.filter((r) => r.closed).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const filled = Math.round(pct / 10);
  const bar = '🟩'.repeat(filled) + '⬜'.repeat(10 - filled);
  const daysLeft = daysBetween(today, plan.launchDate);

  const line = (r, withDate = true) =>
    `- [${r.closed ? 'x' : ' '}] ${withDate ? `**${fmtDay(r.date)}** · ` : ''}${r.title}${r.number ? ` (#${r.number})` : ''} · ${WHO[r.who]}`;

  const todays = rows.filter((r) => r.date === today);
  const overdue = rows.filter((r) => r.date < today && !r.closed);
  const next = rows.filter((r) => r.date > today && r.date <= addDays(today, 3) && !r.closed);

  const out = [];
  out.push(`# 🚀 ${plan.title}: ${fmtDay(plan.launchDate, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}`);
  out.push('');
  out.push(`${bar} **${done} of ${total} done (${pct}%)** · ${daysLeft > 0 ? `**${daysLeft} days to launch**` : daysLeft === 0 ? '**Launch day!**' : 'Launched'}`);
  out.push('');
  out.push(`## 👉 Today · ${fmtDay(today, { weekday: 'long', month: 'long', day: 'numeric' })}`);
  if (todays.length) todays.forEach((r) => out.push(line(r, false)));
  else out.push('_Nothing planned today. Catch up on anything overdue, or take a break._');
  out.push('');
  if (overdue.length) {
    out.push(`## ⚠️ Overdue (${overdue.length})`);
    overdue.forEach((r) => out.push(line(r)));
    out.push('');
  }
  if (next.length) {
    out.push('## 🔜 Next 3 days');
    next.forEach((r) => out.push(line(r)));
    out.push('');
  }
  out.push('## 📅 Full plan');
  for (const w of plan.weeks) {
    const wr = rows.filter((r) => r.week === w.id);
    const wd = wr.filter((r) => r.closed).length;
    const start = wr.length ? wr[0].date : w.due;
    const current = today >= start && today <= w.due;
    out.push(`<details${current ? ' open' : ''}><summary><b>${w.title}</b> · ${wd}/${wr.length} done${wd === wr.length && wr.length ? ' ✅' : ''}</summary>`);
    out.push('');
    wr.forEach((r) => out.push(line(r)));
    out.push('');
    out.push('</details>');
    out.push('');
  }
  if (plan.afterLaunch?.length) {
    out.push('<details><summary><b>After launch (not needed for Jan 5)</b></summary>');
    out.push('');
    plan.afterLaunch.forEach((t) => out.push(`- ${t}`));
    out.push('');
    out.push('</details>');
    out.push('');
  }
  out.push('---');
  out.push(`_This list updates by itself: whenever a task issue is closed or reopened, and every morning at 6 AM IST. Last updated ${updatedAt}. To tick a task, close its issue (ticking a box here does not count). To move a date, change \`launch/plan.json\`._`);
  return out.join('\n');
}

async function listAll(github, route, params) {
  const all = [];
  for (let page = 1; page < 50; page++) {
    const { data } = await github.request(route, { ...params, per_page: 100, page });
    all.push(...data);
    if (data.length < 100) break;
  }
  return all;
}

async function ensureLabel(github, repo, { name, color, description }) {
  try {
    await github.rest.issues.createLabel({ ...repo, name, color, description });
  } catch (e) {
    if (e.status !== 422) throw e; // 422 = already exists
  }
}

async function run({ github, context, core }) {
  const repo = { owner: context.repo.owner, repo: context.repo.repo };
  const plan = JSON.parse(fs.readFileSync(path.join(process.env.GITHUB_WORKSPACE || '.', 'launch/plan.json'), 'utf8'));
  const today = todayIn(plan.timezone);

  // Only create or adopt issues on push, manual run or schedule.
  // On issue events we just redraw the list (fast, and avoids races).
  const syncIssues = context.eventName !== 'issues';

  let issues = (await listAll(github, 'GET /repos/{owner}/{repo}/issues', { ...repo, state: 'all' })).filter((i) => !i.pull_request);

  if (syncIssues) {
    await ensureLabel(github, repo, { name: TASK_LABEL, color: 'ff3b2f', description: 'On the launch to-do list' });
    await ensureLabel(github, repo, { name: TRACKER_LABEL, color: 'ffb300', description: 'The live launch to-do list' });
    for (const l of Object.values(OWNER_LABELS)) await ensureLabel(github, repo, l);

    const milestones = await listAll(github, 'GET /repos/{owner}/{repo}/milestones', { ...repo, state: 'all' });
    const msByWeek = {};
    for (const w of plan.weeks) {
      let ms = milestones.find((m) => m.title === w.title);
      if (!ms) {
        ({ data: ms } = await github.rest.issues.createMilestone({ ...repo, title: w.title, due_on: `${w.due}T18:29:59Z` }));
        core.info(`Created milestone ${w.title}`);
      }
      msByWeek[w.id] = ms.number;
    }

    for (const task of plan.tasks) {
      let issue = issues.find((i) => (i.body || '').match(MARKER_RE)?.[1] === task.id);
      if (!issue && task.adopt) issue = issues.find((i) => i.title.trim().toLowerCase() === task.title.toLowerCase() && !MARKER_RE.test(i.body || ''));

      const labels = [TASK_LABEL, OWNER_LABELS[task.who].name];
      if (!issue) {
        const { data } = await github.rest.issues.create({ ...repo, title: task.title, body: taskBody(task), labels, milestone: msByWeek[task.week] });
        issues.push(data);
        core.info(`Created #${data.number} ${task.title}`);
        continue;
      }
      const body = mergeBody(issue.body, task);
      const curLabels = issue.labels.map((l) => (typeof l === 'string' ? l : l.name));
      const title = task.adopt ? issue.title : task.title;
      const needs = title !== issue.title || body !== (issue.body || '') || issue.milestone?.number !== msByWeek[task.week] || labels.some((l) => !curLabels.includes(l));
      if (needs) {
        const { data } = await github.rest.issues.update({ ...repo, issue_number: issue.number, title, body, milestone: msByWeek[task.week], labels: [...new Set([...curLabels, ...labels])] });
        Object.assign(issue, data);
        core.info(`Linked #${issue.number} to ${task.id}`);
      }
    }
  }

  const rows = plan.tasks.map((t) => {
    const issue = issues.find((i) => (i.body || '').match(MARKER_RE)?.[1] === t.id);
    return { ...t, number: issue?.number, closed: issue?.state === 'closed' };
  });

  const updatedAt = new Date().toLocaleString('en-IN', { timeZone: plan.timezone, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + ' IST';
  const body = renderTracker(plan, rows, today, updatedAt);

  let tracker = issues.find((i) => i.state === 'open' && i.labels.some((l) => (l.name || l) === TRACKER_LABEL));
  if (!tracker) {
    if (!syncIssues) return core.info('No tracker issue yet; run the workflow manually once.');
    ({ data: tracker } = await github.rest.issues.create({ ...repo, title: '📋 Launch to-do list (updates itself)', body, labels: [TRACKER_LABEL] }));
    core.info(`Created tracker #${tracker.number}`);
    try {
      await github.graphql('mutation($id: ID!) { pinIssue(input: { issueId: $id }) { issue { number } } }', { id: tracker.node_id });
    } catch (e) {
      core.warning(`Could not pin the tracker issue (pin it by hand): ${e.message}`);
    }
  } else if (tracker.body !== body) {
    await github.rest.issues.update({ ...repo, issue_number: tracker.number, body });
  }
  core.notice(`Launch list: ${tracker.html_url}`);
}

module.exports = run;
module.exports.renderTracker = renderTracker;
module.exports.todayIn = todayIn;
module.exports.mergeBody = mergeBody;
