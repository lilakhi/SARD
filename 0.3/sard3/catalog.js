// IDs are save keys. Labels can change freely. An archived craft stays in old ledgers.
const crafts = {
  hammer: {
    label: "Hammering",
    icon: 5,
    jobs: [
      "Smith’s hammer",
      "Anvil tools",
      "Caravan axles",
      "Gate ironwork",
      "Fortress hinges",
    ],
    trial: "A hundred matched hammer faces",
  },
  haft: {
    label: "Handlework",
    icon: 1,
    jobs: [
      "Acacia handles",
      "Axe hafts",
      "Bound sword grips",
      "Carved tool sets",
      "Palmwood oars",
    ],
    trial: "A chest of seamless fitted hafts",
  },
  fire: {
    label: "Firing",
    icon: 4,
    jobs: [
      "Hardened chisels",
      "Tempered axe heads",
      "Billet batch",
      "Spring steel",
      "Crucible steel",
    ],
    trial: "Twelve equal heats of steel",
  },
  grind: {
    label: "Grinding",
    icon: 2,
    jobs: [
      "Butcher’s knives",
      "Axe sharpening",
      "Honed blades",
      "Sword sharpening",
      "Sabre polishing",
    ],
    trial: "A mirror finish on twelve blades",
  },
  mail: {
    label: "Mail weaving",
    icon: 9,
    jobs: [
      "Mail repairs",
      "Riveted panels",
      "Mail sleeves",
      "Mail restoration",
      "Armour repairs",
    ],
    trial: "A coat of forty thousand rings",
  },
  arrows: {
    label: "Arrow making",
    icon: 6,
    jobs: [
      "Arrowheads",
      "Straight shafts",
      "Matched shafts",
      "Bound quivers",
      "Arrow repairs",
    ],
    trial: "A thousand balanced arrows",
  },
  gilt: {
    label: "Gilding",
    icon: 10,
    jobs: [
      "Sword pommel",
      "Sabre guard",
      "Blade inlay",
      "Sword fittings",
      "Guard refinishing",
    ],
    trial: "A continuous pattern on twelve guards",
  },
  trade: {
    label: "Bartering",
    icon: 0,
    jobs: [
      "Charcoal exchange",
      "Hide exchange",
      "Iron purchase",
      "Timber contract",
      "Caravan provisions",
    ],
    trial: "Balance a caravan’s annual accounts",
  },
};
// [working minutes, dinars, XP]. Ratios must rise strictly in both currencies.
const rates = [
  [12, 20, 10],
  [60, 145, 75],
  [120, 450, 240],
  [240, 1080, 600],
  [480, 2640, 1440],
  [720, 4500, 2520],
  [4320, 32400, 19440],
];
// [station, cumulative XP gate, one-time price]
const stations = [
  ["Hand tools", 0, 0],
  ["Small hearth", 20, 40],
  ["Stone anvil", 90, 175],
  ["Covered forge", 800, 1400],
  ["Courtyard workshop", 4800, 8500],
  ["Master’s workshop", 30000, 52000],
  ["House of iron", 340000, 620000],
  ["Grand armoury", 720000, 1250000],
];
const stages = [
  "Young helper",
  "Shop owner · Bare means",
  "Self-sufficient smith",
  "Respected smith",
  "Master craftsman",
  "Foremost in Arabia",
  "World-renowned smith",
];
const mastery = 600 * 60;
const catalog = {};
function order(id, skill, name, tier, gate, icon = crafts[skill].icon) {
  const [minutes, pay, xp] = rates[tier];
  catalog[id] = {
    id,
    skill,
    name,
    minutes,
    pay,
    xp,
    gate,
    icon,
    trial: tier === 6,
  };
}
order("hinges", "hammer", "Iron hinges", 0, 0, 0);
order("haft", "haft", "Acacia haft", 0, 0);
for (const [skill, c] of Object.entries(crafts)) {
  c.jobs.forEach((name, i) =>
    order(skill + "-" + rates[i + 1][0], skill, name, i + 1, i + 1),
  );
  order(skill + "-trial", skill, c.trial, 6, 5);
}

// Minutes of practice for each duration tier, independent of career XP.
const thresholds = [0, 0, 60, 240, 960, 2880, mastery];
// Each step produces one named part. Inputs reference earlier outputs by index.
// The final step delivers the commission or installs a reusable tool.
const projects = {};
function plan(id, name, gate, tool, price, requires, steps) {
  const project = { id, name, gate, tool, price, requires, steps: [] };
  projects[id] = project;
  for (const [label, part, skill, tier, inputs = []] of steps) {
    const index = project.steps.length;
    const key = id + "_" + index;
    order(key, skill, label, tier, gate);
    const step = catalog[key];
    Object.assign(step, {
      project: id,
      index,
      inputs,
      part,
      pay: index === steps.length - 1 ? price : 0,
    });
    project.steps.push(step);
  }
}
plan(
  "tongs",
  "Forge tongs",
  1,
  true,
  0,
  [],
  [
    ["Draw out the jaws", "Paired jaws", "hammer", 0],
    ["Shape the reins", "Iron reins", "hammer", 0],
    ["Rivet the pivot", "Forge tongs", "hammer", 0, [0, 1]],
  ],
);
plan(
  "axe",
  "Woodcutter’s axe",
  1,
  false,
  285,
  [],
  [
    ["Forge the axe head", "Axe head", "hammer", 1],
    ["Carve an acacia haft", "Carved haft", "haft", 0],
    ["Wedge the head onto the haft", "Mounted axe", "haft", 0, [0, 1]],
    ["Hone the edge", "Woodcutter’s axe", "grind", 0, [2]],
  ],
);
plan(
  "sword",
  "Soldier’s sword",
  1,
  false,
  685,
  ["tongs"],
  [
    ["Hammer the blade", "Forged blade", "hammer", 1],
    ["Shape the grip", "Acacia grip", "haft", 0],
    ["Temper the blade", "Tempered blade", "fire", 1, [0]],
    ["Fit the hilt", "Assembled sword", "haft", 0, [1, 2]],
    ["Grind the edge", "Soldier’s sword", "grind", 1, [3]],
  ],
);
plan(
  "plate",
  "Drawplate",
  2,
  true,
  0,
  ["tongs"],
  [
    ["Forge a flat plate", "Iron plate", "hammer", 1],
    ["Punch graduated holes", "Pierced plate", "hammer", 0, [0]],
    ["Harden the plate", "Drawplate", "fire", 1, [1]],
  ],
);
plan(
  "mailcoat",
  "Riveted mail coat",
  2,
  false,
  1850,
  ["plate"],
  [
    ["Buy wire stock", "Wire stock", "trade", 1],
    ["Draw even wire", "Wire coils", "hammer", 2, [0]],
    ["Cut and weave the rings", "Mail panels", "mail", 2, [1]],
    ["Rivet the seams", "Riveted mail coat", "mail", 1, [2]],
  ],
);
plan(
  "jig",
  "Fletching jig",
  3,
  true,
  0,
  [],
  [
    ["Carve the guide", "Shaft guide", "haft", 1],
    ["Fit the clamps", "Fletching jig", "hammer", 1, [0]],
  ],
);
plan(
  "quiver",
  "Caravan arrows",
  3,
  false,
  3520,
  ["jig"],
  [
    ["Forge heads", "Arrowheads", "hammer", 2],
    ["Straighten the shafts", "Straight shafts", "arrows", 2],
    ["Fletch the shafts", "Fletched shafts", "arrows", 3, [1]],
    ["Seat the heads", "Caravan arrows", "arrows", 2, [0, 2]],
  ],
);
plan(
  "sabre",
  "Gilt sabre",
  4,
  false,
  10270,
  ["sword", "tongs"],
  [
    ["Forge a curved blade", "Curved blade", "hammer", 4],
    ["Carve the hilt", "Sabre hilt", "haft", 2],
    ["Temper the steel", "Hardened blade", "fire", 3, [0]],
    ["Inlay the sword guard", "Gilt hilt", "gilt", 3, [1]],
    ["Fit and finish", "Gilt sabre", "grind", 4, [2, 3]],
  ],
);
// Preserve the original quick route to the stone anvil.
const stationNeeds = {
  3: ["tongs", "axe"],
  4: ["sword", "plate"],
  5: ["mailcoat", "quiver"],
  6: ["sabre"],
};
