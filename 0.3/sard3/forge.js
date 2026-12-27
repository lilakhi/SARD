const $ = (id) => document.getElementById(id),
  dlg = document.querySelector("dialog"),
  key = "atyab-sard-03";
const fmt = (n) => n.toLocaleString("en-US"),
  duration = (m) =>
    m < 60
      ? m + " min"
      : Math.floor(m / 60) + "h" + (m % 60 ? " " + (m % 60) + "m" : "");
const escapeText = (t) =>
  String(t)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const valid = (n) => Number.isSafeInteger(n) && n >= 0;
function inspect(x) {
  if (
    !x ||
    x.version !== 3 ||
    !x.bench ||
    !x.finished ||
    !Object.entries(x.bench).every(
      ([k, a]) =>
        Object.hasOwn(projects, k) &&
        Array.isArray(a) &&
        a.every((i) => valid(i) && i < projects[k].steps.length - 1),
    ) ||
    !Object.values(x.finished).every(valid) ||
    ![x.last, x.g, x.xp, x.m, x.count].every(valid) ||
    x.g >= stations.length ||
    x.last < 1e12 ||
    x.last > Date.now() + 86400000
  )
    return false;
  if (
    x.job &&
    (!Object.hasOwn(catalog, x.job.id) ||
      !valid(x.job.left) ||
      x.job.left > catalog[x.job.id].minutes * minute)
  )
    return false;
  return (
    [x.practice, x.trials, x.choices].every(
      (v) => v && typeof v === "object",
    ) &&
    Object.values(x.practice).every(valid) &&
    [x.vol, x.log, x.flags, x.seen].every(Array.isArray) &&
    x.vol.length === 3 &&
    x.vol.every((v) => valid(v) && v <= 100) &&
    x.log.every(
      (v) => v && valid(v.pay) && valid(v.xp) && typeof v.name === "string",
    )
  );
}
let s = fresh(Date.now()),
  blocked = false;
try {
  const raw = localStorage.getItem(key);
  if (raw) {
    const old = migrate(JSON.parse(raw));
    if (inspect(old)) s = old;
    else blocked = true;
  }
} catch {
  blocked = true;
}
function save() {
  try {
    if (blocked) throw Error();
    localStorage.setItem(key, JSON.stringify(s));
    $("save").textContent = "Saved locally";
  } catch {
    $("save").textContent = "Save unavailable · export in Ledger";
  }
}
let quiet = false,
  page = 0,
  pick = s.job?.id || "hinges";
const lightWork = () =>
  ["haft", "grind", "arrows", "gilt", "trade"].includes(
    catalog[s.job.id].skill,
  );
function modal(title, html) {
  $("content").innerHTML = "<h2>" + title + "</h2>" + html;
  if (!dlg.open) dlg.showModal();
}
$("close").onclick = () => dlg.close();
let section = s.g ? "contracts" : "jobs",
  detail = catalog[s.job?.id]?.project || "",
  leaf = 0;
function changeSection(next, id = "") {
  section = next;
  detail = id;
  page = 0;
  leaf = 0;
  $("filter").value = "";
  render();
}
$("workTab").onclick = () => changeSection("jobs");
$("projectsTab").onclick = () => changeSection("contracts");
const namesOf = (ids) => ids.map((id) => projects[id].name).join(", ");
function nextUnlock(p) {
  const tier = [1, 2, 3, 4, 5, 6].find(
    (i) => (s.practice[p] || 0) < thresholds[i],
  );
  if (!tier) return done(s, p) ? "Mastered" : "Trial · Master’s workshop";
  return (
    duration(thresholds[tier] - (s.practice[p] || 0)) +
    " more practice for " +
    duration(rates[tier][0]) +
    " jobs · " +
    stations[Math.min(tier, 5)][0]
  );
}
function projectBook() {
  const q = projects[detail];
  const orders = $("orders"),
    action = $("action");
  $("pages").innerHTML = "";
  if (!q) {
    const all = Object.values(projects).filter((v) => v.gate <= s.g);
    leaf = Math.min(leaf, Math.floor((all.length - 1) / 4));
    orders.innerHTML = all
      .slice(leaf * 4, leaf * 4 + 4)
      .map((v) => {
        const missingItems = missing(s, v.requires);
        const line =
          s.finished[v.id] && v.tool
            ? "Installed"
            : missingItems.length
              ? "Needs " + namesOf(missingItems)
              : (s.bench[v.id]?.length || 0) +
                " / " +
                v.steps.length +
                " steps · " +
                duration(v.steps.reduce((t, p) => t + p.minutes, 0)) +
                (s.finished[v.id] ? " · ✓" : "");
        return (
          '<button class="order project" data-project="' +
          v.id +
          '">' +
          icon(
            {
              sword: 10,
              sabre: 10,
              tongs: 5,
              plate: 0,
              axe: 4,
              mailcoat: 9,
              jig: 1,
              quiver: 6,
            }[v.id],
          ) +
          "<span>" +
          v.name +
          "<em>" +
          line +
          "</em></span><b>" +
          (v.tool ? "Keep" : fmt(v.price) + " d") +
          "</b></button>"
        );
      })
      .join("");
    if (all.length > 4) {
      $("pages").innerHTML =
        "<button id=older " +
        (!leaf ? "disabled" : "") +
        ">‹</button>Leaf " +
        (leaf + 1) +
        " of " +
        Math.ceil(all.length / 4) +
        "<button id=newer " +
        ((leaf + 1) * 4 >= all.length ? "disabled" : "") +
        ">›</button>";
      $("older").onclick = () => {
        leaf--;
        render();
      };
      $("newer").onclick = () => {
        leaf++;
        render();
      };
    }
    action.innerHTML =
      "<div class=hint>" +
      (needs(s).length
        ? "For the " + stations[s.g + 1][0] + " · " + namesOf(needs(s))
        : "Open a plan to see its steps. Keep tools in the shop or deliver a contract for dinars.") +
      "</div>";
    return;
  }
  const ready = q.steps.filter((p) => eligible(s, p));
  const selected = ready.find((p) => p.id === pick) || ready[0];
  pick = selected?.id || "";
  const parts = inventory(s, q);
  const installed = q.tool && s.finished[q.id];
  const reason = missing(s, q.requires);
  orders.innerHTML =
    '<button class=return data-project="">‹ All plans</button><h3>' +
    q.name +
    " · " +
    (q.tool ? "Keep" : fmt(q.price) + " d") +
    "</h3>" +
    q.steps
      .map((p) => {
        const complete = installed || built(s, p),
          busy = s.job?.id === p.id;
        const inputs = p.inputs
          .filter((i) => !built(s, q.steps[i]))
          .map((i) => q.steps[i].part);
        const note = complete
          ? p.part
          : busy
            ? "In progress"
            : inputs.length
              ? "Needs " + inputs.join(" + ")
              : crafts[p.skill].label +
                " · " +
                duration(p.minutes) +
                " · " +
                p.xp +
                " XP";
        return (
          '<button class="order step ' +
          (complete ? "made" : pick === p.id ? "sel" : "") +
          '" data-id="' +
          p.id +
          '" ' +
          (complete || !eligible(s, p) ? "disabled" : "") +
          "><b>" +
          (complete ? "✓" : p.index + 1) +
          "</b><span>" +
          p.name +
          "<em>" +
          note +
          "</em></span></button>"
        );
      })
      .join("") +
    "<p class=note>" +
    (installed
      ? "Installed permanently"
      : reason.length
        ? "Requires " + namesOf(reason)
        : parts.length
          ? "On bench · " + parts.map((p) => p.part).join(", ")
          : s.finished[q.id]
            ? "Delivered × " + s.finished[q.id] + " · Ready to repeat"
            : "Select any ready step.") +
    "</p>";
  const benefit = Object.values(projects)
    .filter((v) => v.requires.includes(q.id))
    .map((v) => v.name);
  const use = q.tool
    ? "Keep this tool to unlock " + benefit.join(" and ") + "."
    : "Paid on delivery · " + fmt(q.price) + " dinars";
  action.innerHTML =
    "<div class=hint>" +
    use +
    "</div>" +
    (reason.length
      ? "<button id=need class=primary>Open " +
        projects[reason[0]].name +
        "</button>"
      : selected
        ? "<button class=primary id=start " +
          (s.job || quiet ? "disabled" : "") +
          ">" +
          (s.job
            ? "Workshop occupied"
            : selected.name + " · " + duration(selected.minutes)) +
          "</button>"
        : "");
  if ($("need"))
    $("need").onclick = () => {
      detail = reason[0];
      render();
    };
  if ($("start"))
    $("start").onclick = () => {
      start(s, selected.id, Date.now());
      save();
      render();
      tick();
    };
}

function visible() {
  const f = $("filter").value;
  return Object.values(catalog)
    .filter(
      (p) =>
        !p.project &&
        eligible(s, p) &&
        (!f || f === p.skill || f === String(p.minutes) + "m"),
    )
    .sort((a, b) => a.minutes - b.minutes);
}
function filters() {
  let old = $("filter").value;
  const available = Object.values(catalog).filter(
    (p) => !p.project && eligible(s, p),
  );
  $("filter").innerHTML =
    '<option value="">All available orders</option>' +
    Object.entries(crafts)
      .filter(([id]) => available.some((p) => p.skill === id))
      .map(([id, c]) => '<option value="' + id + '">' + c.label + "</option>")
      .join("") +
    rates
      .filter(([m]) => available.some((p) => p.minutes === m))
      .map(
        ([m]) =>
          '<option value="' + m + 'm">' + duration(m) + " orders</option>",
      )
      .join("");
  $("filter").value = old;
  if (!$("filter").value) $("filter").selectedIndex = 0;
}
function render() {
  const plansOpen = section === "contracts" && s.g > 0;
  $("tabs").hidden = !s.g;
  $("filter").hidden = !!plansOpen;
  $("projectsTab").className = plansOpen ? "active" : "";
  $("workTab").className = !plansOpen ? "active" : "";
  document.querySelector("article h2").textContent = plansOpen
    ? "Workshop plans"
    : "Order book";
  filters();
  const list = visible(),
    pages = Math.ceil(list.length / 4);
  page = Math.max(0, Math.min(pages - 1, page));
  const rows = list.slice(page * 4, page * 4 + 4);
  if (!plansOpen && !rows.some((p) => p.id === pick)) pick = rows[0].id;
  $("stats").innerHTML =
    "<div><span>Experience</span>" +
    fmt(s.xp) +
    "</div><div><span>Dinars</span>" +
    fmt(s.m) +
    "</div><div><span>Delivered</span>" +
    fmt(s.count) +
    "</div>";
  if (plansOpen) projectBook();
  else {
    $("orders").innerHTML =
      rows
        .map(
          (p) =>
            '<button class="order ' +
            (pick === p.id ? "sel" : "") +
            '" data-id="' +
            p.id +
            '">' +
            icon(p.icon) +
            "<span>" +
            p.name +
            "<em>" +
            duration(p.minutes) +
            " · " +
            fmt(p.xp) +
            " XP</em></span><b>" +
            fmt(p.pay) +
            " d</b></button>",
        )
        .join("") +
      (s.g === 0
        ? "<p>Two small jobs will pay for a hearth of your own.</p>"
        : "");
    $("pages").innerHTML =
      '<button aria-label="Previous page" ' +
      (!page ? "disabled" : "") +
      " id=prev>‹</button>Leaf " +
      (page + 1) +
      " of " +
      pages +
      '<button aria-label="Next page" ' +
      (page === pages - 1 ? "disabled" : "") +
      " id=next>›</button>";
    $("prev").onclick = () => {
      page--;
      render();
    };
    $("next").onclick = () => {
      page++;
      render();
    };
    const p = catalog[pick],
      perHour = (n) => fmt(Math.round((n * 60) / p.minutes));
    $("action").innerHTML =
      "<div class=row><span>" +
      crafts[p.skill].label +
      "</span><span>+" +
      fmt(p.xp) +
      " XP · " +
      fmt(p.pay) +
      " d</span></div><small>" +
      perHour(p.pay) +
      " dinars / hr &nbsp; · &nbsp; " +
      perHour(p.xp) +
      " XP / hr</small><button class=primary id=start " +
      (s.job || quiet ? "disabled" : "") +
      ">" +
      (s.job ? "Workshop occupied" : "Begin work · " + duration(p.minutes)) +
      "</button>";
    $("start").onclick = () => {
      start(s, p.id, Date.now());
      save();
      render();
      tick();
    };
  }
  $("letter").hidden = !pending(s);
  const n = stations[s.g + 1];
  $("upgrade").textContent =
    n && !needs(s).length && s.xp >= n[1] && s.m >= n[2]
      ? "Workshop ✦"
      : "Workshop";
  $("nextStation").textContent = n
    ? n[0] + " · " + fmt(n[2]) + " d"
    : "Grand armoury";
}
$("orders").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) {
    if (b.hasAttribute("data-project")) {
      detail = b.dataset.project;
      pick = "";
    } else pick = b.dataset.id;
    render();
  }
};
$("filter").onchange = () => {
  page = 0;
  render();
};
function clock(ms) {
  const t = Math.ceil(ms / 1000);
  return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
function tick() {
  const now = Date.now(),
    settled = advance(s, now),
    change = quiet !== resting(now);
  quiet = resting(now);
  if (change || settled) {
    if (change) dlg.close();
    render();
    save();
  }
  document.body.classList.toggle("quiet", quiet);
  const j = s.job,
    p = j && catalog[j.id],
    last = s.log[0];
  $("tag").textContent = quiet ? "Courtyard" : stage(s);
  $("caption").textContent = quiet
    ? ""
    : j
      ? crafts[p.skill].label
      : stations[s.g][0];
  $("work").textContent = quiet
    ? "A quiet pause"
    : j
      ? p.name
      : last
        ? last.kind || "Work delivered"
        : "The hearth is lit";
  $("status").textContent = quiet
    ? ""
    : j
      ? duration(p.minutes) +
        " of work · " +
        fmt(p.xp) +
        " XP · " +
        (p.project
          ? projects[p.project].tool
            ? "shop tool"
            : fmt(projects[p.project].price) + " d on delivery"
          : fmt(p.pay) + " dinars")
      : last
        ? last.name +
          " · +" +
          fmt(last.xp) +
          " XP" +
          (last.pay ? " · +" + fmt(last.pay) + " dinars" : "")
        : "Choose a commission from the order book.";
  $("bar").style.width =
    (j ? 100 * (1 - j.left / (p.minutes * minute)) : 0) + "%";
  $("footer").hidden = quiet;
  $("clock").textContent = j
    ? clock(j.left) + " work left"
    : s.g === 0
      ? "First tools"
      : fmt(s.count) + " dispatched";
}
function shop() {
  const next = stations[s.g + 1];
  modal(
    "Workshop",
    "<small>" +
      stage(s) +
      " · " +
      fmt(s.m) +
      " dinars</small><p>Installed · " +
      stations[s.g][0] +
      "</p>" +
      (next
        ? "<h3>" +
          next[0] +
          "</h3><p>" +
          fmt(next[1]) +
          " XP required · " +
          fmt(next[2]) +
          " dinars<br>Still needed · " +
          fmt(Math.max(0, next[1] - s.xp)) +
          " XP and " +
          fmt(Math.max(0, next[2] - s.m)) +
          " dinars</p><p>Tools kept · " +
          (namesOf(
            Object.keys(projects).filter(
              (k) => projects[k].tool && s.finished[k],
            ),
          ) || "None") +
          "</p>" +
          (needs(s).length
            ? "<p>Also complete · " + namesOf(needs(s)) + "</p>"
            : "") +
          "<p>" +
          (s.g < 5
            ? "Unlocks " +
              duration(rates[s.g + 1][0]) +
              " single jobs with sufficient practice."
            : s.g === 5
              ? "Opens the national rank after four trials."
              : "Opens the world rank after all trials.") +
          "</p><button class=primary id=buy " +
          (needs(s).length || s.xp < next[1] || s.m < next[2]
            ? "disabled"
            : "") +
          ">Buy for " +
          fmt(next[2]) +
          " dinars</button>"
        : "All stations installed.") +
      "<p>Only dinars are spent. Longer orders earn more per working hour. Five daily pauses stop the clock for ten minutes each, even offline.</p>",
  );
  if (next)
    $("buy").onclick = () => {
      if (buy(s, Date.now())) {
        section = "contracts";
        detail = "";
        leaf = 0;
        page = 0;
        dlg.close();
        render();
        save();
        tick();
      }
    };
}
$("upgrade").onclick = shop;
$("skills").onclick = () => {
  const pct = Math.floor(100 * progress(s));
  modal(
    "Crafts",
    "<small>" +
      stage(s) +
      " · " +
      pct +
      '% craft completion</small><progress max=1 value="' +
      progress(s) +
      '"></progress><p>Complete 600 working hours in a craft and own the master’s workshop to open its 72-hour trial. Finish all trials and purchase the grand armoury for the highest rank.</p>' +
      Object.entries(crafts)
        .map(
          ([id, c]) =>
            "<p>" +
            c.label +
            " · " +
            (done(s, id)
              ? "Trial passed"
              : duration(s.practice[id] || 0) + " / 600h") +
            '<progress max="' +
            mastery +
            '" value="' +
            (s.practice[id] || 0) +
            '"></progress><small>' +
            nextUnlock(id) +
            "<br>Trial · " +
            c.trial +
            '</small><button data-craft="' +
            id +
            '" ' +
            (!Object.values(catalog).some(
              (p) => !p.project && eligible(s, p) && p.skill === id,
            )
              ? "disabled"
              : "") +
            ">" +
            (eligible(s, catalog[id + "-trial"]) ? "View trial" : "Find work") +
            "</button></p>",
        )
        .join("") +
      "<h3>Career</h3>" +
      stages
        .map((x) => "<div>" + (stage(s) === x ? "◆ " : "· ") + x + "</div>")
        .join(""),
  );
  document.querySelectorAll("[data-craft]").forEach(
    (b) =>
      (b.onclick = () => {
        section = "jobs";
        detail = "";
        $("filter").value = b.dataset.craft;
        const list = visible();
        pick = list.at(-1).id;
        page = Math.floor((list.length - 1) / 4);
        render();
        dlg.close();
      }),
  );
};
$("book").onclick = () => {
  modal(
    "Ledger",
    "<small>" +
      fmt(s.count) +
      ' dispatched · last 50 steps shown</small><p>Keep a copy before moving the game or changing browsers.</p><button id=out>Export save</button> <button id=load>Restore save</button><input hidden id=file type=file accept=".json"><div id=message></div>' +
      s.log
        .map(
          (x) =>
            "<div class=row><p>" +
            escapeText(x.name) +
            "</p><span>" +
            fmt(x.xp) +
            " XP" +
            (x.pay ? " · " + fmt(x.pay) + " d" : "") +
            "</span></div>",
        )
        .join(""),
  );
  $("out").onclick = () => {
    tick();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(s)], { type: "application/json" }),
    );
    a.download = "SARD-" + Date.now() + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $("load").onclick = () => $("file").click();
  $("file").onchange = async (e) => {
    try {
      const x = migrate(JSON.parse(await e.target.files[0].text()));
      if (!inspect(x)) throw Error();
      if (confirm("Replace this game with the selected SARD save?")) {
        s = x;
        section = s.g ? "contracts" : "jobs";
        detail = catalog[s.job?.id]?.project || "";
        blocked = false;
        dlg.close();
        tick();
        render();
        save();
      }
    } catch {
      $("message").textContent = "Could not read a valid 0.2 or 0.3 save.";
    }
  };
};
$("letter").onclick = () => {
  const e = pending(s);
  if (!e) return;
  modal(
    "Letters",
    "<article>" +
      escapeText(e.text) +
      "</article>" +
      e.options
        .map((o, i) =>
          o.approved === true
            ? '<button data-option="' +
              i +
              '">' +
              escapeText(o.text) +
              "</button>"
            : "",
        )
        .join(""),
  );
  document.querySelectorAll("[data-option]").forEach(
    (b) =>
      (b.onclick = () => {
        if (choose(s, e.id, +b.dataset.option)) {
          save();
          render();
          dlg.close();
        }
      }),
  );
};
$("footer").innerHTML =
  "<span id=clock></span><button id=nextStation></button>";
$("nextStation").onclick = shop;
$("focus").onclick = () => {
  $("focus").textContent = document.body.classList.toggle("compact")
    ? "↩ Orders"
    : "⛶  Focus";
};
render();
tick();
save();
setInterval(tick, 500);
setInterval(save, 10000);
addEventListener("pagehide", () => {
  tick();
  save();
});
document.addEventListener("visibilitychange", () => {
  tick();
  save();
});
