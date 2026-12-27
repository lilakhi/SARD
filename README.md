# SARD
GPT built clicker type flash game type 2012 Zynga type Blacksmith game


# SARD | سَرْد
## Developer Reference & Maintenance Guide

**Project:** Atyab™ Games — 006
**Current Version:** v0.3
**Subtitle:** From Soot to Shaykh

---

## 1. Purpose

This document serves as a quick reference for developers maintaining,
balancing, expanding, or troubleshooting SARD.

The project should remain modular, readable, and maintainable without
requiring AI assistance or complete codebase regeneration for minor
changes.

Developers should be able to modify individual mechanics, assets,
recipes, and interface elements independently wherever possible.

---

## 2. Codebase Overview

| File | Responsibility |
|---|---|
| `index.html` | Main interface, navigation, and static text |
| `forge.css` | Styling, layout, colors, and responsiveness |
| `forge.js` | UI rendering, menus, buttons, dynamic text, and saving |
| `engine.js` | Progression, timers, prerequisites, prayer breaks, and rewards |
| `catalog.js` | Items, recipes, contracts, XP rates, prices, and unlocks |
| `stories.js` | Reserved narrative content and future story expansion |
| `sound.js` | Audio synthesis and workshop effects |
| `drawings.js` | SVG item illustrations |
| `readings.js` | Islamic references and sourced readings |
| `build.py` | Compiles the project into a standalone HTML file |
| `test.cjs` | Automated gameplay and progression tests |
| `README.md` | Engineering and project documentation |

---

## 3. Quick Modification Reference

Use the following table to locate commonly modified mechanics.

| Modification | File | Search Term / Identifier |
|---|---|---|
| Static menu text | `index.html` | Relevant displayed text |
| Dynamic menu text | `forge.js` | Relevant displayed text |
| Prayer-related text | `forge.js`, `index.html` | `prayer` |
| Mandatory prayer breaks | `engine.js` | `bells` |
| Prayer break duration | `engine.js` | `breakMinutes` |
| XP and dinar rewards | `catalog.js` | `rates` |
| Workshop upgrade prices | `catalog.js` | `stations` |
| Skill progression requirements | `catalog.js` | `thresholds` |
| Mastery requirements | `catalog.js` | `mastery` |
| Sword manufacturing sequence | `catalog.js` | `plan("sword"` |
| Workshop prerequisites | `catalog.js` | `stationNeeds` |
| Career progression titles | `catalog.js` | `stages` |
| Hammer sound effects | `sound.js` | `strike()` |
| Save identification | `forge.js` | `key` |
| Item illustrations | `drawings.js` | Relevant item identifier |
| Narrative content | `stories.js` | Relevant event identifier |
| Islamic references | `readings.js` | Relevant source |

Identifiers reflect the v0.3 development handoff and should be
verified against the current source when necessary.

Use VS Code's global search (`Ctrl + Shift + F`) to locate references
across the entire project.

---

## 4. Local Development

### Requirements

- Modern web browser
- Text editor or IDE (VS Code recommended)
- Python 3
- Node.js
- Git (recommended)

### Editing

1. Extract the source archive.
2. Open the project directory in your preferred editor.
3. Modify the relevant source files.
4. Open or refresh `index.html` in your browser.
5. Test the affected functionality.
6. Run the automated tests before distributing changes.

Avoid modifying the compiled standalone HTML directly.

Changes made directly to the compiled file may be overwritten
during the next build.

### Building

From the project root:

```bash
python build.py
```

This generates the standalone distributable HTML version.

### Testing

```bash
node test.cjs
```

Run tests after modifying:

- Progression requirements
- XP or dinar rewards
- Crafting recipes
- Contract dependencies
- Workshop upgrades
- Prayer timing
- Offline progression
- Save data structures

Automated tests do not replace manual interface and audio testing.

---

## 5. Architectural Principles

### Separation of Responsibilities

Maintain a clear separation between:

- Gameplay logic
- Content and balancing data
- User interface
- Visual assets
- Audio assets
- Narrative content
- Persistent save data

Where possible, new content should be introduced through data
definitions rather than modifications to the core engine.

### Data-Driven Development

The following systems should remain independently expandable:

- Skills
- Recipes
- Materials
- Components
- Contracts
- Equipment
- Workshop upgrades
- Achievements
- Prerequisites
- Career stages
- Narrative events

Avoid hardcoding individual recipes or contracts into the engine
when a reusable data structure can accomplish the same task.

### Dependency Management

The progression system must support:

- Single prerequisites
- Multiple simultaneous prerequisites
- Skill-based prerequisites
- Equipment-based prerequisites
- Component-based prerequisites
- Contract completion requirements
- Workshop upgrade requirements
- Career stage requirements
- Future narrative requirements

Dependencies should be validated to prevent circular requirements,
unreachable content, and progression deadlocks.

---

## 6. Gameplay Design Constraints

### Idle-First Gameplay

SARD is designed around consistency rather than continuous engagement.

The player makes decisions while the workshop performs the majority
of the work independently.

Design targets:

- Approximately 90% unattended gameplay.
- Minimal required interaction.
- No advantage from rapid or repetitive clicking.
- No punishment for attending to real-world responsibilities.
- No mandatory daily login streaks.
- No artificial urgency to collect completed work.
- Approximately 1–2 years of consistent progression toward completion.
- Additional mastery challenges for dedicated players.

### Reward Economy

Longer tasks must provide greater rewards per unit of time.

This applies to both XP and dinars.

Example:

| Duration | Dinars | Dinars/Hour | XP | XP/Hour |
|---|---:|---:|---:|---:|
| 12 minutes | 20 | 100 | 10 | 50 |
| 1 hour | 145 | 145 | 75 | 75 |
| 2 hours | 450 | 225 | 240 | 120 |
| 4 hours | 1,080 | 270 | 600 | 150 |
| 8 hours | 2,640 | 330 | 1,440 | 180 |
| 12 hours | 4,500 | 375 | 2,520 | 210 |
| 72 hours | 32,400 | 450 | 19,440 | 270 |

Short tasks retain strategic value by providing immediate liquidity.

Long tasks reward patience, planning, and consistency.

These values are balancing references and may change during
development.

### Meaningful Craftsmanship

Manufactured objects should serve a purpose beyond generating XP
and currency.

Objects may function as:

- Contract deliverables
- Manufacturing components
- Permanent workshop equipment
- Equipment upgrades
- Progression prerequisites
- Tools required for advanced craftsmanship

Avoid introducing large quantities of mechanically redundant items.

### Contract-Based Manufacturing

Complex objects should require multiple manufacturing stages.

Example:

    Forge blade ──> Temper blade ──┐
                                  ├──> Assemble ──> Grind ──> Deliver
    Shape handle ─────────────────┘

Individual stages award relevant skill experience.

The completed contract awards the agreed monetary payment.

The engine must enforce component dependencies and prevent players
from performing manufacturing stages without the necessary objects.

---

## 7. Islamic Design Constraints

These constraints are fundamental to the project and must not be
removed or bypassed during routine development.

- No music.
- No gambling or maysir.
- No riba.
- No alcohol or pork.
- No magic or shirk-based mechanics.
- No free mixing.
- No human or animal facial representations.
- No rewards or experience points for religious worship.
- No mechanics encouraging neglect of religious obligations.
- No monetization through religious obligations or worship.

### Prayer Breaks

The workshop observes five mandatory daily prayer breaks.

These represent the blacksmith's routine within the game, not the
player's personal prayer schedule.

Prayer breaks must:

- Occur automatically.
- Remain non-configurable by the player.
- Interrupt active production.
- Temporarily suspend workshop activity and sounds.
- Resume production after the break.
- Apply consistently to offline progression.
- Provide no XP, currency, bonuses, or achievements.

Do not introduce prayer reminders, personal prayer schedules,
optional prayer buttons, or religious scoring systems.

The prayer system is part of the simulated workshop's daily life.

### Islamic References

All Qur'anic verses, hadith, and religious statements must be
accurately sourced.

Maintain a distinction between:

- Direct quotations
- Translations
- Paraphrases
- Developer commentary

Do not invent religious statements or attribute unsourced quotations
to scholars or Islamic texts.

---

## 8. Narrative Development

Narrative content is currently restricted pending further consultation
regarding the permissibility of fictional storytelling.

The game must remain fully playable without fictional lore.

### Future Expansion

The architecture should accommodate:

- Shared narrative milestones
- Optional narrative modules
- Handwritten correspondence
- Conditional contracts
- Choice-based narratives
- Persistent decisions and consequences
- AI-assisted content development
- Manually authored story arcs
- Regional and international developments

All narrative content must remain subject to human review and
approval before becoming accessible to players.

### Narrative Constraints

The player should not be offered deliberately immoral courses
of action.

Choices may present different permissible approaches, each with
different consequences.

Good intentions do not necessarily guarantee favorable worldly
outcomes.

Future narrative development may explore:

- Honorable craftsmanship
- Integrity under pressure
- Refusal of corruption
- Service to the community
- Respect for Arabia and its people
- Independence from unjust authority
- Careful selection of companions
- Encouraging good and forbidding evil

Do not implement unapproved fictional content merely because the
engine supports it.

Narrative modules must be removable without breaking mechanical
progression.

---

## 9. Code Documentation Standards

### General Expectations

- Use descriptive variable and function names.
- Keep functions focused on individual responsibilities.
- Avoid unnecessary abstractions.
- Avoid unexplained numerical constants.
- Document non-obvious dependencies.
- Document the reason behind important design decisions.
- Keep balancing values centralized.
- Remove obsolete comments and interface instructions.
- Preserve backward compatibility where reasonably possible.

### Comment Etiquette

Comments should explain why something exists, not merely repeat
what the code already communicates.

Poor example:

```javascript
// Add 20 dinars.
player.dinars += 20;
```

Better example:

```javascript
// Short commissions provide immediate liquidity but deliberately
// offer a lower hourly return than longer commissions.
player.dinars += reward;
```

### Function Documentation

Document important functions using a consistent format.

Example:

```javascript
/**
 * Determines whether a manufacturing stage can begin.
 *
 * Validates required components, equipment, skill levels,
 * and previous manufacturing stages.
 *
 * @param {Object} player - Current player state.
 * @param {Object} task - Manufacturing stage definition.
 * @returns {boolean} Whether all prerequisites are satisfied.
 */
```

Document side effects when functions modify persistent player state.

---

## 10. Save Compatibility

Changes affecting persistent data require additional consideration.

Before modifying the save structure:

1. Identify affected fields.
2. Determine whether existing saves remain compatible.
3. Introduce a migration when necessary.
4. Preserve legitimate player progress.
5. Test importing saves from previous versions.
6. Document compatibility limitations.

Never silently reset player progress.

Maintain save export and restoration functionality.

---

## 11. Release Documentation Standard

Every significant update should include a developer handoff.

A complete handoff should identify:

- What changed.
- Why it changed.
- Which files were modified.
- Which functions or constants were modified.
- Where developers can adjust the new behavior.
- Whether existing saves remain compatible.
- Which tests were performed.
- Known issues and technical debt.
- Decisions made without explicit project-owner approval.

### Example Handoff

| File | Function / Identifier | Change |
|---|---|---|
| `catalog.js` | `plan()` | Added equipment recipes |
| `engine.js` | `eligible()` | Added equipment requirements |
| `forge.js` | `shop()` | Updated workshop interface |
| `forge.css` | `.project` | Adjusted contract spacing |

Include relevant line numbers where available, but prioritize
searchable function names and identifiers because line numbers
may change between versions.

### Minor Updates

Minor changes should not require redistribution of the entire
codebase.

Where appropriate, provide:

- Individual replacement functions
- Replacement code blocks
- Modified individual files
- Git-compatible patch files
- Precise search-and-replace instructions

Full rebuilds should primarily be reserved for significant
architectural changes or distributable releases.

---

## 12. Known Issues & Technical Debt

### v0.3

- Some prayer-related interface text may still reference obsolete
  configuration options or manual prayer controls.
- Search `index.html` and `forge.js` for these references.
- Remove obsolete instructions without modifying the mandatory
  prayer-break mechanics.
- Long-term progression balancing requires continued playtesting.
- Narrative expansion remains pending approval.
- Additional meaningful equipment dependencies are planned.

Update this section as issues are discovered or resolved.

---

## 13. Guiding Philosophy

SARD should reward patience, craftsmanship, honorable work,
careful planning, and consistency over time.

The game should complement the player's responsibilities rather
than compete with them.

A player should be able to begin a task, leave the computer,
attend to beneficial work, and return without being penalized
for having a life outside the game.

Development decisions should preserve this principle.

---

**Atyab™ Games**

**SARD — سَرْد**

*From Soot to Shaykh.*
