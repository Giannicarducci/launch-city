# Gameplay playtest and outcome reference

This report separates authored outcome counts from verified journey coverage. It does not claim that every combination of decisions and relationships has been played.

## How many outcomes does the game have?

There are **six main career-ending families**, **23 detailed checkout review categories**, and **90 rotating field-case configurations**. These measure different things and should not be added together.

| Scope | Count | What the count means |
| --- | ---: | --- |
| Career endings | 6 | Complete as Afterglow CEO; complete as Daybreak Works Founder; lose employment after breaching the reserve limit; lose employment after missing recovery; voluntarily accept Nightline's offer; employment ends after repeated serious misconduct. These span the supported career paths. |
| Checkout reviews | 23 | Distinct authored review IDs. Several IDs have different titles or explanations depending on the situation. |
| Rotating Level 1 field cases | 90 | Five case families × three underlying causes × two Friday events × three rollout constraints. These are scenario configurations, not endings. |
| Guided-week pilot records | 6 | Three supported interventions × groups of six or twelve. There are two readiness classes: the task target is met, or wrong times remain. |
| Levels 2–8 weekly reviews | 7 families | Employment ended, career completed, promotion, final warning, recovery completed, qualifying progress, or another chance. Career completion splits into CEO and Founder. |

The 23 checkout review IDs are `charge-recovery`, `blocked`, `door-repair`, `warning`, `conduct`, `overpromise`, `split`, `deadline`, `forecast`, `scope`, `rework`, `overload`, `developing`, `followup`, `stability`, `insight`, `triage`, `discovery`, `prepared`, `contained`, `manual`, `fallback`, and `delivered`.

## Choices are not unique endings

Each later role has four signed decisions with three options: **81 decision combinations per scenario packet**, before evidence, the Workbench, staffing, social campaigns, money and relationships are considered.

One decision vector across each of Levels 2–8 gives `3^28`, approximately **22.9 trillion raw choice combinations**. This is not a count of authored endings or reachable complete careers: many choices lead to the same review category, and poor results can prevent progression. Repeat weeks, timing and carried state make a total of distinct final states impractical without first defining which differences count.

## Assessment limits to keep visible during testing

The beginner interview and guided week use authored coaching and explicit application checks. The interview checks selected answers; training keeps selected actions and optional written notes without semantically grading prose. The interview supports retries leading to an offer; it is not a hiring pass/fail assessment. Learning mistakes are protected and do not change actual career cash or promotion credits. Repeated direct personal abuse has its own explicit three-warning conduct rule; practice remains isolated from the saved career.

Later reviews use selected decisions, evidence, operational models and rule checks. Natural-language feedback can vary when a model is connected, but generated wording is not an additional simulation ending.

## Source references

- [Checkout review precedence and IDs](../dist/outcomes.js): `evaluate`, approximately lines 185–275.
- [Field-case rotation and configuration](../dist/season.js): `draw`, `rollouts`, and `settle`, approximately lines 20–118; [authored case families](../dist/assignments.js).
- [Later-role review and terminal rules](../dist/campaign.js): approximately lines 150–227.
- [Voluntary exit and earlier career recovery rules](../dist/career.js): approximately lines 222 and 613–692.
- [Three-warning conduct ending](../dist/inputguard.js): `inspect`, `response` and `ended`.
- [Guided-week interventions and pilot result rules](../dist/onboarding.js): approximately lines 33–36 and 236–242.
- [Level 2 packets](../dist/productlab.js) and [Levels 3–8 packets](../dist/leaderlab.js): four signed stages with three choices each.

## Findings and verified coverage

The original interview advanced on any nonempty written reply. It now checks single- or multiple-answer selections, explains wrong choices and retains coached retries. Keyword-based gates in checkout planning, time-sensitive requests and senior handoffs were also replaced with explicit decisions and action readbacks. Optional prose cannot manufacture work, complete a request or add review points.

Application-handler tests completed all eight levels and both CEO and Founder endings. Additional good, poor, recovery and repeated-failure branches cover every later role. They check reserve boundaries, unavailable owners, rejected appointments, and protection of saved careers during practice. All six guided pilot configurations were tested with wrong choices, retries, reloads and exactly-once reservations.

The owner's browser completed the original full guided week. A fresh browser run verified all four revised interview checks, a wrong-answer retry and the offer. An isolated later-role run verified the nonsense redirect, three HR warnings, CEO dismissal and return to the unchanged saved career.

Obvious garbled inputs are caught locally; a connected model can vary dialogue. This is not a universal semantic detector. Three direct insults end the run, while quoted incident reports, HR help, apologies and ordinary frustration are excluded. Conduct in practice and replays cannot alter the original career.

**New career → Start fresh** replaces current progress and restarts at the interview. It requires one in-game confirmation and no backup step. **First-week practice** rehearses the chapter without replacing the saved career.

Handler tests use disposable in-memory saves. These checks do not qualify live-model quality, physical microphones or public mobile/tablet inference, and they do not exhaust all possible decision histories.

Release verification completed: **87/87 source suites** and **70/70 packaged integration suites** passed. The standalone HTML and both ZIP archives were rebuilt from a clean source snapshot; archive contents were verified.
