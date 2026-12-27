# SARD 0.3 • Atyab Games

Open index.html directly in a recent desktop browser. No install, server, API key or network required. Only the optional references open external pages. Use Sound to enable the synthesized mix. Focus hides the book. A browser may throttle sound and animation in a hidden tab.

## Playing and saving

Start with hinges or an acacia haft. The order book shows only unlocked work. Choose the duration or craft filter, select a row and press Begin work. The rates beneath the book refer to working time. A finished order ships and pays once. There is no collection deadline, automatic repetition, streak or penalty for staying away. At 40 dinars and 20 XP, open Workshop to buy the hearth. The next station requires 175 dinars and 90 XP. Experience is never spent.

Use a single tab. Save data is local to the browser and may be tied to the file path. **Ledger → Export save** writes a JSON backup. Use **Restore save** to move it. Back up before moving the HTML or clearing browser data. The new version has a separate local save. Use Ledger → Export save in 0.2, then Ledger → Restore save in 0.3. Previously purchased stations, practice, XP, money, trials and the active job carry over. New plans start empty. Earlier purchases remain valid. Only the 50 latest deliveries appear in the ledger. Career totals persist. The local clock and saves are trusted, unsuitable for a shared economy.

## Contracts, tools and single jobs

After buying the hearth, open Contracts & tools. Select a plan, choose a ready step and begin. Each step takes a separate decision. One activity runs at a time, but unfinished plans stay on their own benches while you do other work. Once the final step finishes, the product ships automatically for the full contract price or becomes a permanent tool. Only deliveries count toward the order total. The ledger keeps the last 50 operations including intermediate parts.

- The tongs unlock the soldier’s sword and drawplate. The plate enables mail contracts. The fletching jig enables caravan arrow contracts. Completing the sword also opens the path to a gilt sabre.
- The covered forge requires tongs and an axe delivery. The courtyard requires a sword delivery and drawplate. The master’s workshop needs a mail coat and caravan arrows. The house of iron requires a gilt sabre. These gates supplement XP and payment.
- Each plan has its own parts. A sold handle from Single jobs cannot double as a handle for a current sword. A fresh contract needs fresh parts. Permanent tools survive every delivery.
- Single jobs are independent service orders and still pay immediately upon completion. Longer single jobs require both station and practice in that craft. For 2, 4, 8 and 12 hours the thresholds are 1, 4, 16 and 48 hours respectively. Contract steps follow the plan prerequisites instead and also train the craft. Practice credits completed working time. XP is shared career experience.
- Developer notes — catalog.js defines plans with stable IDs. Each step is [action, output, skill, duration tier, input indices]. Reference prior steps only and use each part once. Ensure every branch joins the final step. Never reorder shipped indices without a save migration. Tool and delivery prerequisites use finished counts, while the bench stores completed indices for the current run. inventory derives the unconsumed parts. Validate new stations against cyclic dependencies with the complete career test.

## Pacing and career

| Working time | Dinars |     XP | Dinars/hour | XP/hour |
| ------------ | -----: | -----: | ----------: | ------: |
| 12 min       |     20 |     10 |         100 |      50 |
| 1 h          |    145 |     75 |         145 |      75 |
| 2 h          |    450 |    240 |         225 |     120 |
| 4 h          |  1,080 |    600 |         270 |     150 |
| 8 h          |  2,640 |  1,440 |         330 |     180 |
| 12 h         |  4,500 |  2,520 |         375 |     210 |
| 72 h trial   | 32,400 | 19,440 |         450 |     270 |

Every completed job contributes its base minutes to the chosen craft. Both career XP and money are accelerated by longer commitments. Practice tracks time directly so the longest jobs cannot bypass mastery. The same eight crafts are available through Single jobs once the hearth is installed. Later stations unlock longer versions. Gilding is confined to weapon fittings and blades.

| Stage                         | Gate                          |
| ----------------------------- | ----------------------------- |
| Young helper                  | Starting tools                |
| Shop owner with limited means | Small hearth                  |
| Self-sufficient smith         | Covered forge                 |
| Respected smith               | Courtyard workshop            |
| Master craftsman              | One trial                     |
| Foremost in Arabia            | Four trials and House of iron |
| World-renowned smith          | All trials and Grand armoury  |

Crafts shows **craft completion**. Each of eight crafts needs 600 working hours and then one 72-hour trial. Trials require the master’s workshop. All stations and all trials complete the career. The minimum is 5,376 productive hours, or 448–672 days at 12–8 productive hours daily. A full simulated progression takes 5,383.6 hours with some surplus practice. This estimate excludes unassigned time and prayer pauses. No calendar gate forces a player to return daily. Trials are long single commissions with distinct specifications, not interactive puzzles.

Every local calendar day the in-game smith stops for ten minutes at 05:00, 12:15, 15:30, 18:00 and 20:00. These fixed fictional shop hours are independent of the player's religious timetable. No location queries, reminders, settings, prayer records or rewards. The same interval subtraction applies to closed tabs. A pause adds elapsed time without resetting work.

## Engineering

Run from the extracted folder.

```sh
node test.cjs
python3 build.py
```

The first command simulates rates, offline timing, purchases, the full career and abstract event gates. The second builds a portable SARD-0.3.html with assets and license embedded using only Python's standard library. Run the result directly. A fresh output path avoids overwriting a release. For smoke testing, complete two short orders, buy a hearth, verify filtering, reload in progress, export and restore a save, and test the mobile view. Use a simulated clock for long jobs.

- catalog.js holds stable craft IDs, icons, recipes, station costs, skill thresholds and rewards. Each craft has five ordinary job names ordered from one to twelve hours and one trial. Add a craft with that structure and it joins filters, training, trials and completion automatically. Adjust the duration rows and associated gates together. Run the ratio tests after every edit.
- engine.js is independent of the DOM. advance is the only settlement path. Keep one active order. Clock input is epoch milliseconds, catalog times and practice are minutes. Payment and XP are integers. Never award practice for paused or excess time. All trial gates, progress and career calculations belong here.
- forge.js owns the UI, storage, restore validation and event dispatch. sound.js handles Web Audio and canvas. Update lightWork for a new craft using a rasp instead of hammer blows. drawings.js holds icon paths. readings.js keeps religious paraphrases and source links separate from the fiction system.
- Before removing a craft, migrate any active order and preserve earned credit in a versioned archive. Never reuse IDs. New crafts change the completion denominator. Decide how to preserve completed careers before shipping a schema change. Back up a real save and test the migration on a copy.
- Keep comments focused on units, invariants and reasons for decisions. Use descriptive IDs. Keep changes to reward rules accompanied by a test.

### Optional narrative boundary

stories.js ships as an empty array. Letters stays hidden. No narrative calls, characters or generated text are bundled. A future shared sequence can use station and orders as minimum gates. Optional branches require flags. An approved option may set flags that affect later letters about the outside world. No event can change shop money, XP or prayer handling. The consequence may differ from the hoped-for outcome without making the action unethical.

Each entry has the following data shape. The placeholder is intentionally inactive.

```json
{
  "id": "arc-01",
  "approved": false,
  "station": 2,
  "orders": 5,
  "requires": [],
  "text": "",
  "options": [
    { "id": "a", "approved": false, "text": "", "flags": ["branch-a"] },
    { "id": "b", "approved": false, "text": "", "flags": ["branch-b"] }
  ]
}
```

Use stable, unique IDs and prefix flags by arc. pending selects the first approved unseen entry whose requirements are met and which has an approved choice. choose enforces the same check and prevents replay. Decisions, flags and seen entries survive backup. Use one approved acknowledgement for a shared event. For a branch, put the selected flag in the next entry's requires. Keep essential shared events free of exclusive flags. A future review can consider integrity under patronage, ties to Arabia and choice of companions. Every selectable action should itself be acceptable. Test both branches and the no-stories path.

AI generation is deferred. A future offline authoring tool can propose short passages and order wording against existing catalog IDs. Treat drafts as untrusted plain text. Require human review of every option and consequence before assigning approval in the release data. A boolean is a publishing gate, not a religious judgment. Do not let generated text set earnings, change references, insert executable code or approve itself. No model client, live generated orders or external service is active in this release.

Caveat by The Caveat Project Authors, distributed under the SIL Open Font License in OFL.txt.
