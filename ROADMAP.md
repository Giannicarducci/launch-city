# Launch City roadmap

**Current milestone: the beginner interview and first training week are implemented in the working build and awaiting owner playtest.** The existing eight-level career remains available. The new chapter teaches decision-making through supervised work; validated AI reasoning grades remain future work.

## Implemented in the working build

| Area | Current behavior |
| --- | --- |
| Entry interview | Four supportive prompts, optional coaching, a fresh retry and an offer. Previous PM employment and personal disclosure are not required. |
| Five training days | Monday covers the role and customer; Tuesday evidence; Wednesday scope and a brief; Thursday negotiation and handoff; Friday results and changed-fact application. Each day includes explanation, an example, activity, practice, feedback and recap. |
| Executable supervised work | Three strategies address a saved concert guide: refresh the saved listing, test an update banner, or offer a staffed reminder. Their costs and results differ. |
| Agreement before action | A coworker accepts a bounded scope. The player can edit the proposal, inspect the action readback and explicitly confirm the reservation. A repeated click or resumed result does not spend twice. |
| Protected training | A separate $300 allocation supports the pilot. Training adds no promotion credits, career quota contribution, firing/rival penalties or use of the career learning allowance. Normal stakes begin at the explicit handoff into story week 2. |
| Notebook and continuity | Interview replies, assistance, lesson drafts, opened records, artifacts and accepted training work are recorded. New-career onboarding resumes from saved progress. Repetitive retry history is bounded, with consolidation disclosed in the notebook. |
| Existing players | Existing careers continue normally. First-week practice runs separately; an experienced-player path skips training. Practice does not overwrite the saved career. |
| Authored and optional AI help | Authored teaching and structured application checks work without a model. A connected model can offer optional experimental coaching about a draft. Coaching does not assign a reasoning grade, insert an answer or commit work. |

Semantic reasoning is labelled **not assessed** in this chapter. The existing career's rules-based review and promotion system continues after onboarding; proposed new scoring thresholds have not been installed.

## Verification for the owner playtest

- Offline source checks pass with Node.js 22; all 65 packaged integration suites pass against the standalone HTML.
- The standalone game, source archive and Firebase archive build successfully with verified archive contents.
- Real browser workflows complete the interview, all five days and the story-week-2 handoff at desktop and phone viewport sizes. The tablet opening also renders without page errors or horizontal overflow.
- The standalone file starts and resumes an interview draft with networking disabled.
- Coaching privacy, stale responses, duplicate reservations, imported-state recovery and calendar labels are covered by automated tests. Model calls were mocked; no live grader or physical-device inference qualification is claimed.

## Awaiting owner playtest

Use the [eight-step playtest guide](docs/ONBOARDING-PLAYTEST.md) to check:

- Whether someone on their first day as a PM understands the task, the evidence and the available help.
- Whether the four interview prompts feel supportive and the five days teach distinct skills.
- Whether their own words, unsupported proposals and coworker objections receive clear treatment.
- Whether previewing, editing, confirming, saving and returning preserve the intended plan and its cost.
- Whether Friday's changed facts invite a different response and the transition into normal career stakes is clear.
- Whether the lesson cards feel at home in Afterglow on the devices the owner uses.

Address that feedback before calling this milestone accepted. Device layout checks and an owner playtest do not establish that a model can grade PM reasoning reliably on public players' phones or tablets.

## Next: prove assessment quality

- Assign assessment-reference ownership and arrange independent review of role-specific examples.
- Define anchored judgments for evidence, causal explanation, trade-offs, uncertainty, feasibility and verification.
- Test concise, weak, borderline and supported alternative arguments across all eight roles. Separate development examples from held-out qualification cases.
- Keep initial reasoning, the final assisted plan, changed-fact understanding and business results separate.
- Calibrate any contribution to promotion before enabling it. The design's credit thresholds remain proposals, not validated measurements or current game rules.
- Test whether newcomers apply what they learn to unfamiliar situations, rather than only receiving higher in-game scores.

## Next: extend the simulation and coworkers

- Extend executable player-authored plans and materially different strategies across both Level 1 engines and Levels 2–8.
- Unify authored character profiles, player edits, individual knowledge and career-scoped history across the existing behavior systems.
- Ground disagreements and later callbacks in witnessed evidence, accepted commitments and actual follow-through.
- Preserve practice/replay isolation, legacy-save provenance and the distinction between friendship, professional trust and authority.

The working chapter records introductory history; it is not the completed shared-memory redesign for every coworker and career level.

## Next: qualify providers and devices

- Prove a free built-in inference route against the same role-specific standard on declared supported desktop, phone and tablet configurations.
- Measure real loading, response time, memory, interruptions and completed workflows on physical devices. Model loading and responsive screenshots alone are insufficient.
- Verify model/runtime versions, distribution rights and any hosted-service limits before choosing the public default. No owner-funded paid inference or automatic paid rescue is planned.
- Implement and test explicit player-owned API and computer-local connections. A personal API may charge its owner's provider account; a connection test alone does not qualify a model to grade promotion work.
- Keep clearly labelled Guided play available when AI is unavailable, with semantic reasoning marked **not assessed**.

Internal work can proceed in smaller proofs. The intended full-AI public release still covers all eight career levels and all three supported device types. If a free configuration fails that quality or device gate, report the blocker before expanding or changing the release claim.

See the [PRD](docs/PRODUCT-REQUIREMENTS.md), [question library](docs/INTERVIEW-QUESTION-BANK.md) and [AI gameplay design proposal](docs/AI-GAMEPLAY-DESIGN.md) for the underlying direction. This roadmap distinguishes the current working milestone from that broader plan.
