# Launch City · Level 1 logic review

**Verdict — 6/10 for simulation logic. Keep Level 2 on hold.** This is a design judgment. The score reflects how consistently the game explains why a choice changed someone's behavior, a business result or a career decision.

The best part is the checkout investigation. The app can show 1,200 purchases for two very different reasons. If Finance settled 1,500 orders, the missing 300 are a reporting problem. If it settled 1,200, Afterglow is short $1,200 in platform fees at $4 per order. That distinction also makes the people more credible. Javi wants a reproducible failure. You need bank evidence to challenge Joel's headline and both a ledger and a device report to challenge Alex's claim.

## 1. The cast controls can buy a promotion credit

I played the same opening checkout case twice. I delegated the relief shift to Alex, won a venue visit, chose checkout, door pilot and buyer recovery, and joined no Office decisions or meetings. Both weeks met the operational goal and all six skill thresholds.

| Result | Default cast | All off duty |
|---|---:|---:|
| Colleague moves | 12 | 0 |
| Wait at the door | 8 min | 7 min |
| Player reputation | 58 | 64 |
| Alex's standing | 62 | 52 |
| Promotion credits | 0 | 1 |

The first review says I need to lead a decision. The second drops that requirement. It even reports that Growth stayed out after I assigned the relief shift to Alex. This makes turning colleagues off an effective career strategy.

**Priority fix.** Keep the player's cast controls. Count an explicit handoff or stand-up as leadership when no one checks in. Use one record of Alex's assignment in staffing, rivalry and the review. A credited assignment must appear in all three. Verify that reducing the cast cannot earn an otherwise missing leadership credit.

## 2. People have voices, but a meeting can decide their positions for them

I compared 66 pairs on each of three topics, with evidence available in every case. In 92 of 198 discussions the pair began with the same preference. The second speaker still had to argue the other side. The script often acknowledges the agreement. The decision engine then treats the speakers as advocates for opposite outcomes. When I selected the joint plan on opening night, all 66 pairs reduced wait by exactly one minute and backlog by exactly one case.

A common cost for a specific task can make sense. The issue is that expertise, authority and actual disagreement rarely constrain which solution can be executed. Asking someone to test a counterargument can also cause them to be treated as the losing side.

**Priority fix.** Store each person's preferred plan separately from the objection they are asked to voice. Permit agreement and abstention. Let the participants change the conditions for success. Javi can reproduce a fault, Daniel can authorize a rollback, Cesarino can identify an unowned handoff, Christina can secure an explicit owner and Joel can claim a contribution only if he saw the work. A participant who voiced a risk should remember whether you resolved it.

## 3. A $100 difference swings funding by 13 points

I started both runs at 62 funding with the same customer problem, staff, sponsor choice, shift coverage and evidence. I switched only the first two sprint slots. Both plans qualified for promotion credit, kept the line under ten minutes, closed all six duplicate-charge reviews and left zero routine cases.

| Work done first | Paid orders | Shortfall against $6,000 | Wait | Rollback prep | Funding |
|---|---:|---:|---:|---:|---:|
| Repair checkout | 1,480 | $80 | 7 min | 23 min | 70 |
| Pilot the guest list | 1,455 | $180 | 4 min | 27 min | 57 |

At 1,460 orders the volume component awards three points. Below that line it subtracts ten. The faster door plan takes the same volume penalty as leaving checkout broken at 1,200 orders. The other funding components were identical.

**Priority fix.** Scale the impact with fee loss and unresolved exposure. If 1,460 is an investor condition, put it in Marcus's briefing and show the calculation in the review. A player should be able to explain what three minutes at the door cost.

## 4. The target and the skill grade answer different questions

I enumerated every legal ordering of three distinct standard projects in the checkout case under the ten-day limit. Across all 120, the best result was 1,480 paid orders from 2,000 starts, or 74%. The stated aim is 75% in a comparable week. The best checkout-first run earned 3/3 for owning outcomes while still missing that mark by 20 orders and $80 in fees.

A stretch target can be valuable. A PM can also manage a shortfall well. The review needs to distinguish the quality of the decision from the result.

**Priority fix.** Show the actual rate, the target, the remaining gap and a named next action beside the grade. Carry the gap into the next week's opening brief, or explicitly describe 75% as a longer-term aim.

## 5. Friday can spend an engineer's time twice

In the drill run with the door pilot, interviews and payment repair, Friday showed 30 minutes of rollback preparation, one review slot freed by preparation savings and five completed reviews by 8 PM. Dispatch starts at 7:40. The formula converts minutes saved into a slot without verifying when the engineer becomes available. If prep starts at dispatch, it finishes at 8:10. If an earlier rehearsal freed another person, the review needs to identify that person and their availability.

**Priority fix.** Track who is assigned, when they become free and how long one review takes. Credit only the work finished by the reporting cutoff. Show late work as pending with a completion estimate.

## What changed in this build

A second stand-up can no longer allocate the same tester, runner or recorder. A rejected conflict costs no time. The four new hires can recall decisions from meetings they attended. Friendly filler alone no longer earns Joel's backing. The office now shows coworkers responding to one another. The five larger issues above remain open.

## Reproduction and scope

Run `node logic-check.cjs` in the extracted source folder. It runs the career comparisons through the game's handlers with fixed randomness, enumerates sprint choices through the outcome engine, and isolates the guided meeting rules for the pair comparisons. The sprint maximum refers to standard projects in the checkout case. It excludes custom work and the separate event-tracking case. The meeting comparison measures the joint decisions' direct operational effects. Individual relationships can still differ.

Run `node tests/offline.cjs` for regression checks. These use a simulated browser environment. They establish that the implemented rules execute. They cannot decide whether those rules teach sound judgment. The game can use a local language model for bounded choices and dialogue. The game engine owns staffing, time, funding and grades.
