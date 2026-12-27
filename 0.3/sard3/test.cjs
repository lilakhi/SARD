// Run with node test.cjs. No browser, network, or real waiting required.
const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const src = ["catalog", "stories", "engine"]
  .map((id) => fs.readFileSync(__dirname + "/" + id + ".js", "utf8"))
  .join("\n");
vm.runInNewContext(src + "\n(" + suite.toString() + ")()", { assert, console });
function suite() {
  const at = (day, h = 0, m = 0) => +new Date(2026, 0, day, h, m);
  for (let i = 1; i < rates.length; i++) {
    const a = rates[i - 1],
      b = rates[i];
    for (const col of [1, 2]) assert(b[col] / b[0] > a[col] / a[0]);
  }
  assert.equal(workingTime(at(1), at(2)), 1390 * minute);
  for (const b of bells) {
    const t = at(1, 0, b);
    assert(!resting(t - 1) && resting(t) && !resting(t + 10 * minute));
    const x = fresh(t - minute);
    assert(start(x, "haft", x.last));
    advance(x, t + 5 * minute);
    assert.equal(x.job.left, 11 * minute);
    assert(!advance(x, t + 20 * minute));
    assert(advance(x, t + 21 * minute));
    assert(!advance(x, at(2)));
    assert.equal(x.m, 20);
  }
  const s = fresh(at(1, 8));
  assert.equal(Object.values(catalog).filter((p) => eligible(s, p)).length, 2);
  assert(!pending(s));
  function finish(id) {
    while (resting(s.last)) advance(s, s.last + minute);
    assert(start(s, id, s.last), id);
    assert(!start(s, id, s.last));
    // Advance once per offline job, including enough time for all five pauses per day.
    const p = catalog[id];
    assert(
      advance(
        s,
        s.last + (p.minutes + 50 * Math.ceil(p.minutes / 1390)) * minute,
      ),
    );
    while (resting(s.last)) advance(s, s.last + minute);
  }
  finish("hinges");
  finish("haft");
  assert(buy(s, s.last));
  finish("fire-60");
  assert.equal(stations[2][2] - s.m, 30);
  assert(!buy(s, s.last));
  finish("hinges");
  finish("haft");
  assert(buy(s, s.last));

  assert(!eligible(s, catalog["mail-120"]));
  finish("fire-120");
  assert.equal(s.m, 460);
  function chain(id) {
    for (const p of projects[id].steps) finish(p.id);
  }
  assert(!eligible(s, catalog.sword_0));
  chain("tongs");
  assert(!eligible(s, catalog.tongs_0));
  assert(!eligible(s, catalog.sword_4));
  finish("sword_1");
  assert(!eligible(s, catalog.sword_3));
  finish("sword_0");
  assert(!eligible(s, catalog.sword_3));
  finish("sword_2");
  assert.equal(inventory(s, projects.sword).length, 2);
  finish("sword_3");
  assert.equal(s.m, 460);
  assert.equal(inventory(s, projects.sword)[0].part, "Assembled sword");
  finish("sword_4");
  assert.equal(s.m, 1145);
  assert(!eligible(s, catalog.sword_4));
  finish("fire-120");
  assert(!buy(s, s.last));
  chain("axe");
  assert(buy(s, s.last));
  chain("plate");
  chain("mailcoat");
  chain("jig");
  chain("quiver");
  while (s.g < 4) {
    if (!buy(s, s.last)) finish("hammer-240");
  }
  chain("sabre");
  function practice(id) {
    const best = Object.values(catalog)
      .filter((p) => !p.project && !p.trial && p.skill === id && eligible(s, p))
      .at(-1);
    finish(best.id);
  }
  while (s.g < 5) {
    if (!buy(s, s.last)) practice("hammer");
  }
  for (const id of Object.keys(crafts)) {
    while (!trained(s, id)) practice(id);
    assert(eligible(s, catalog[id + "-trial"]));
    finish(id + "-trial");
    assert(!eligible(s, catalog[id + "-trial"]));
    while (buy(s, s.last)) {}
  }
  assert.equal(progress(s), 1);
  assert.equal(stage(s), stages[6]);
  console.log(
    "Full career:",
    s.count,
    "orders,",
    Object.values(s.practice).reduce((a, b) => a + b) / 60 + 576,
    "hours",
  );
  // Synthetic IDs only. Unapproved choices cannot be applied, even by direct calls.
  stories.push(
    {
      id: "a",
      approved: true,
      options: [{ approved: false }, { approved: true, id: "x", flags: ["x"] }],
    },
    { id: "b", approved: true, requires: ["x"], options: [{ approved: true }] },
  );
  assert(!choose(s, "a", 0));
  assert(choose(s, "a", 1));
  assert(!choose(s, "a", 1));
  assert.equal(pending(s).id, "b");
  console.log("All checks passed");
}
