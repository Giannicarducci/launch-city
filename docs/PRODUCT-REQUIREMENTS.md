# Launch City — Product Requirements Document

Product requirements and current design. The guided first week is implemented; the interview now uses checked selections instead of unchecked typed replies following playtest feedback. Proposed AI assessment and unverified feasibility remain identified in the [canonical plan](https://chatgpt.com/space/page_a1140415d3848191b2ed247714bfd14a).

## Elevator Pitch

Launch City teaches product management through a realistic career at the fictional company Afterglow. Players begin with a supportive hiring interview and five-day guided training week, then progress through eight roles from Associate PM to CEO or Founder. They investigate customer problems, make explicit decisions, negotiate with distinct coworkers and experience lasting business and relationship consequences. Authored instruction and checked selections keep the current game usable without a model. The broader design adds qualified optional AI reasoning assessment and contextual conversation; that assessment is not yet implemented.

## Who is this app for?

- First-time PM learners, career changers and students who need the job explained through practice.
- Practising PMs who want demanding decisions, professional disagreement and evolving relationships.
- The owner and public players using supported desktops, phones and tablets. Prior PM employment is not required.

## Functional Requirements

1. **Supportive hiring.** Present four entry-level questions using the six themes in the [question bank](INTERVIEW-QUESTION-BANK.md). Require the stated one or two selected actions; check them before advancing. Wrong choices receive specific feedback and a fresh coached retry leading toward an offer. Optional follow-ups also use choices. No typing, résumé, personal story or specialist vocabulary is required; mistakes do not create a hiring rejection.
2. **Five playable training days.** Monday covers the role/customer; Tuesday investigation; Wednesday prioritization and a brief; Thursday coordination and handoff; Friday supervised delivery, results and adaptation. Explain, demonstrate, let the player try, then give feedback.
3. **Protected onboarding.** Use a separate capped $300 training allocation. The week awards no promotion credits or quota contribution, changes no rival standing and consumes none of the career learning allowance. Learning mistakes cause no performance dismissal. Preserve genuine introductory history. Explain normal stakes before the first assessed assignment in story week 2. A separate conduct rule applies throughout: Joshune warns after each targeted direct insult, and Marcus ends employment on the third. HR reports, quoted incidents, ordinary frustration, wrong decisions and requests for help are exempt. Save conduct history across reloads and isolate it in practice branches.
4. **Explicit decisions and optional notes.** Require structured decisions for progression checks. Arbitrary free text, answer length and keyword matches must earn no grade or credit. Keep training and later-career notes optional and unscored; accept dictation where notes are available. Show an editable action readback before confirmation. A time-sensitive coworker request closes only after an explicit authored choice and confirmation; typed discussion cannot grant completion credit. Identify simulation limits honestly when an intervention is unsupported. In Levels 2–8, require both a suitable selected result measure and selected follow-up for a qualifying handoff; an unsuitable handoff may still be filed for feedback.
5. **Reasoning and learning.** Current feedback explains authored decisions and available evidence without claiming semantic assessment. The broader assessment design uses role-specific evidence, causality, trade-off, uncertainty, feasibility and verification criteria. Distinguish initial, assisted-final and changed-fact responses from business results. Grammar, jargon and answer length earn no credit.
6. **Eight-level career.** Increase responsibility through product, team, portfolio, commercial and company decisions. Publish review expectations; keep actual resources, authority and mandatory obligations consequential. Detailed promotion cutoffs remain proposed calibration rules.
7. **Distinct coworkers.** Use authored personalities by default, editable at any time. Give coworkers different expertise, priorities, knowledge and relationships. Support realistic objections, conditional agreement and accurate callbacks across all eight levels.
8. **Durable history.** Save chapters, lesson progress, selections, drafts, artifacts, accepted commitments and assessment provenance. Apply confirmed effects once; keep practice branches separate. Preserve old typed interview replies as legacy, unchecked history and require choices in unfinished legacy interviews. Keep completed chapters complete and resume existing careers without forcing new onboarding. Require the new handoff selections in an unfinished later-role week without rescoring completed reviews.
9. **Free default and optional connections.** Provide a qualified free built-in AI route with no owner-funded paid inference, plus explicit player-owned API/local options. Personal API charges belong to that player's provider account. Never automatically switch to a paid connection. Keep credentials outside career saves, exports and prompts.
10. **Honest fallback.** Keep training guidance separate from AI availability. Authored lessons work immediately; Guided play labels semantic reasoning **not assessed**. Custom unqualified models provide experimental feedback rather than validated promotion grading.

## User Stories

- As a beginner, I can choose actions, ask for help and retry with specific feedback without inventing a professional history.
- As a new hire, I always know my current task, why it matters and where to get help.
- As a learner, I can collect evidence, write a brief and practise a handoff with feedback.
- As a decision maker, I can inspect and correct what the game intends to execute.
- As a colleague, I can address disagreement and see later reactions grounded in shared history.
- As a returning player, I can resume saved work, choose less guidance or revisit isolated practice.
- As a player without AI, I can complete training and continue through labelled Guided checks.

## User Interface

Approved visual direction: keep the new lesson-card layout and incorporate Afterglow's coral, sunset gold, mint/teal and navy identity, using those colors for learning activities differently from the main career interface. Retain readable task cards, coworker portraits and a clear current-day focus.

- **Opening:** hiring conversation, one or two selectable actions per question, optional choice-based follow-ups, coaching, fresh retries and saved progress. No interview text entry is needed.
- **Training workspace:** day/lesson tracker, one current-task card, product view, evidence notebook, brief and always-available help/glossary.
- **Work and conversations:** readable coworker messages, small team meetings, provisional offers and visible time/resource costs.
- **Decision confirmation:** interpreted actions, owners, constraints, measures and stop conditions, all editable before commitment.
- **Review:** explain selected actions, assistance, delivery, learning and next steps; identify notes as unscored and semantic reasoning as not assessed. Keep clear AI/Guided/experimental provenance and correction history.
- **Cross-device:** touch-friendly layouts, keyboard access, readable text, editable dictation and interruption recovery. Personality and connection settings remain accessible.

## Validation and Boundaries

First prove the interview, five training days and one complete assessed decision/review with three active coworkers and one candidate free runtime. Test difficult reasoning examples from every role before broad expansion. First public release requires all eight levels and full core AI capabilities on supported desktops, phones and tablets, verified on physical devices. Guided-only mobile play does not meet that AI requirement.

Human reference-review ownership, model quality, minimum devices and supported personal connections remain unverified. Use fresh assessment facts separate from teaching examples. Personal rehearsal answers are excluded from content and grading references.

The previous full-week browser run used the older typed interview. A fresh browser run completed all four revised questions, a wrong-answer retry and the offer. An isolated later-role browser run also verified the nonsense redirect and all three conduct warnings followed by dismissal, then returned to the original saved career unchanged. The structured senior-career handoff passed its campaign integration suite and 56 focused role-specific checks; time-sensitive requests passed 27 focused scenarios. These checks do not establish human learning or model grading reliability, and owner acceptance remains separate.

Detailed specifications: [onboarding](https://chatgpt.com/space/page_313855586a608191add350f1248f0d8b), [assessment](https://chatgpt.com/space/page_a6ea803e35508191b1a25b72a4bd494d), [roadmap](https://chatgpt.com/space/page_4436ddb288848191b0081e5c992d9177).
