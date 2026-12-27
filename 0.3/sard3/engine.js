// Local game-world hours. These five intervals do not estimate anyone’s salah times.
const bells = [300, 735, 930, 1080, 1200],
  breakMinutes = 10,
  minute = 60000;
function workingTime(start, end) {
  if (end <= start) return 0;
  let elapsed = end - start,
    day = new Date(start);
  day.setHours(0, 0, 0, 0);
  // Use local calendar days to handle daylight-saving changes, even offline.
  while (+day <= end) {
    for (const b of bells) {
      const t = new Date(day);
      t.setHours(Math.floor(b / 60), b % 60, 0, 0);
      elapsed -= Math.max(
        0,
        Math.min(end, +t + breakMinutes * minute) - Math.max(start, +t),
      );
    }
    day.setDate(day.getDate() + 1);
  }
  return Math.max(0, elapsed);
}
function resting(now) {
  const d = new Date(now),
    m = d.getHours() * 60 + d.getMinutes();
  return bells.some((b) => m >= b && m < b + breakMinutes);
}
function fresh(now) {
  return {
    version: 3,
    bench: {},
    finished: {},
    last: now,
    g: 0,
    xp: 0,
    m: 0,
    job: null,
    log: [],
    count: 0,
    vol: [42, 32, 35],
    practice: {},
    trials: {},
    flags: [],
    seen: [],
    choices: {},
  };
}
function done(s, id) {
  return !!s.trials[id];
}
function trained(s, id) {
  return (s.practice[id] || 0) >= mastery;
}
function progress(s) {
  const ids = Object.keys(crafts);
  return (
    ids.reduce(
      (sum, id) =>
        sum + Math.min(mastery, s.practice[id] || 0) + (done(s, id) ? 4320 : 0),
      0,
    ) /
    (ids.length * (mastery + 4320))
  );
}
function stage(s) {
  const n = Object.keys(crafts).filter((id) => done(s, id)).length;
  return stages[
    n === Object.keys(crafts).length && s.g >= 7
      ? 6
      : n >= 4 && s.g >= 6
        ? 5
        : n >= 1
          ? 4
          : s.g >= 4
            ? 3
            : s.g >= 3
              ? 2
              : s.g >= 1
                ? 1
                : 0
  ];
}

function migrate(x) {
  if (x.version === 2) {
    x.bench = {};
    x.finished = {};
    x.version = 3;
  }
  return x;
}
function missing(s, ids) {
  return ids.filter((id) => !s.finished[id]);
}
function needs(s) {
  return missing(s, stationNeeds[s.g + 1] || []);
}
function built(s, p) {
  return (s.bench[p.project] || []).includes(p.index);
}
function available(s, q) {
  return (
    s.g >= q.gate &&
    !missing(s, q.requires).length &&
    !(q.tool && s.finished[q.id])
  );
}
function eligible(s, p) {
  if (!p || s.g < p.gate) return false;
  if (p.project) {
    const q = projects[p.project];
    return (
      available(s, q) &&
      !built(s, p) &&
      p.inputs.every((i) => built(s, q.steps[i]))
    );
  }
  if (p.trial) return trained(s, p.skill) && !done(s, p.skill);
  return (s.practice[p.skill] || 0) >= thresholds[p.gate];
}
function inventory(s, q) {
  // The completed step list records history. Only unconsumed outputs are on the bench.
  const made = q.steps.filter((p) => built(s, p));
  return made.filter(
    (p) => !made.some((later) => later.inputs.includes(p.index)),
  );
}
function buy(s, now) {
  const next = stations[s.g + 1];
  if (
    resting(now) ||
    !next ||
    needs(s).length ||
    s.xp < next[1] ||
    s.m < next[2]
  )
    return false;
  s.m -= next[2];
  s.g++;
  return true;
}
function start(s, id, now) {
  advance(s, now);
  const p = catalog[id];
  if (resting(now) || s.job || !eligible(s, p)) return false;
  s.job = { id, left: p.minutes * minute };
  return true;
}
function advance(s, now) {
  if (now <= s.last) return false;
  const previous = s.last;
  s.last = now;
  if (!s.job) return false;
  s.job.left -= workingTime(previous, now);
  if (s.job.left > 0) return false;
  // A single settlement, no unattended repeat loop. Surplus elapsed time is discarded.
  const p = catalog[s.job.id];
  s.job = null;
  s.xp += p.xp;
  s.m += p.pay;
  const q = projects[p.project];
  const final = q && q.steps.at(-1) === p;
  if (q) {
    if (final) {
      s.finished[q.id] = (s.finished[q.id] || 0) + 1;
      delete s.bench[q.id];
    } else (s.bench[q.id] ??= []).push(p.index);
  }
  if (!q || (final && !q.tool)) s.count++;
  if (p.trial) s.trials[p.skill] = true;
  else s.practice[p.skill] = (s.practice[p.skill] || 0) + p.minutes;
  s.log.unshift({
    name: q ? p.part : p.name,
    kind:
      !q || (final && !q.tool)
        ? "Delivered"
        : final
          ? "Tool installed"
          : "Part ready",
    pay: p.pay,
    xp: p.xp,
  });
  s.log.length = Math.min(50, s.log.length);
  return true;
}
// Choices can unlock reviewed text and future events only. Never award money or XP.
function pending(s) {
  return stories.find(
    (e) =>
      !s.seen.includes(e.id) &&
      e.approved === true &&
      s.g >= (e.station || 0) &&
      s.count >= (e.orders || 0) &&
      (e.requires || []).every((f) => s.flags.includes(f)) &&
      e.options.some((o) => o.approved === true),
  );
}
function choose(s, id, index) {
  const e = pending(s);
  if (!e || e.id !== id) return false;
  const o = e.options[index];
  if (!o || o.approved !== true) return false;
  s.seen.push(id);
  s.choices[id] = o.id;
  s.flags.push(...(o.flags || []));
  return true;
}
