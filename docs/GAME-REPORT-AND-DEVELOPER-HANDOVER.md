# Launch City: full game vision, cast, implementation report and developer handover

Repository snapshot: commit `95f868d`, plus the existing uncommitted workspace changes inspected for this report. This report combines the current source in `dist/` with the recovered “Product Manager Simulator” planning conversation. It distinguishes the full intended game, features reported in separate chat builds, and implementation verified in this checkout. These sources are not identical versions of the game.


## Reading the status of this report

The earlier edition documented this checkout and omitted the expanded cast and campaign vision discussed in earlier chats. This revision restores that material from the developer's Product Manager Simulator planning conversation.

Three statuses apply throughout:

- **Verified locally:** inspected in this working tree and, where stated, exercised by its tests.
- **Established vision:** requested by the developer or developed in the recovered design conversation, whether or not implemented here.
- **Reported in another build:** an earlier assistant reported implementing it in a downloadable chat build. The report has not inspected that build’s source or independently repeated its tests.

The historical conversation progressed through named Version 8, 9 and 10 builds. Its latest recovered response reports Joshune, additional problem families and expanded career systems. This local checkout still contains the smaller six-contact implementation. A missing feature here does not mean it was never designed or built elsewhere. Conversely, a statement in an earlier assistant response is not verification of the code currently on disk.

## The complete game vision

Launch City’s intended identity is an immersive PM career and workplace simulation: you walk into a company that has its own history, ambitions, conflicts and ongoing work. You remain the story’s protagonist, but colleagues should be able to work, talk, disagree, investigate and escalate without waiting for you to click them.

The developer explicitly asked for a dynamic experience rather than a reading-heavy case study with a quiz at the end. Learning should emerge through trying products, speaking through the microphone, observing customers, running meetings, using work tools and seeing decisions affect real situations inside the fictional world. Detailed assessment remains available, but it should support the experience rather than replace it.

The intended recurring loop is: arrive in a changing workplace → learn what happened and who knows what → investigate competing explanations → consult people and ask for help → commit scarce time and resources → manage delivery and live incidents → face business, relationship and career consequences → carry that history forward.

### The protagonist and personal stakes

You are building a career, not simply passing a scenario. The expanded design includes salary, promotion eligibility, competitive interviews, reputation, rival PMs, alliances, missed opportunities, performance improvement plans, competing offers, funding pressure, layoffs and termination. The developer’s explicit losing condition is getting fired. These are established direction or separately reported features; the current local ending engine should not be described as implementing the full employment lifecycle.

A promotion should require sustained demonstrated performance, increasingly demanding responsibilities and a fair comparison with rivals. Repeating a memorized recipe, disabling coworkers or maximizing friendliness must not create an automatic promotion ladder. A colleague should sometimes outperform the player legitimately.

Project delivery, business results, colleague relationships and career review are separate dimensions. A delay can demonstrate excellent judgment; an on-time launch can still expose customers to harm or damage trust. Endings should explain those distinctions and trace them to actual decisions.

### A living, autonomous company

The desired character model includes professional objectives, personal ambitions, role-specific knowledge, persistent memory, relationships, workload, stress, decision authority and values. Characters can initiate work, seek verification, negotiate, refuse requests, share information, form alliances, change their minds and escalate concerns.

Autonomy needs causal rules. A character must learn a fact through an observable source; a private report must not become universal knowledge; an employee cannot attend a meeting and perform field work simultaneously. Work should respect dependencies, deadlines and capacity. Characters should agree when their interests align rather than being forced to argue for dramatic effect.

A representative scene from the planning discussion: Cesarino notices a dependency; Joel dismisses it; Christina challenges Joel; Javi independently verifies the issue; Sofia hears about it before the player does. The player then has to reconstruct events, judge the evidence and lead a response. This is a design example, not a scripted scene verified in this checkout.

The long-term AI architecture should combine persistent agent state and authorized action selection with grounded generated dialogue. A model can propose an allowed action; the simulation validates authority, knowledge, capacity and consequences before applying it. Autonomous company behavior is more than ambient walking and more than varying a reply’s wording. It also does not imply employees continue running when the application is closed; the recovered discussion explicitly acknowledged that boundary.

### Support remains available

Realism must still teach the player how to become a better PM. The developer explicitly requested optional guidance through coworkers and other support when needed. The expanded vision therefore preserves access to advice even during independent play. This differs from this checkout’s current behavior, which defers Rae’s coaching in independent runs. Guidance should not carry an arbitrary scoring penalty; assessment should concern what the player understood and did with the help.

### Unpredictability and meaningful scarcity

The developer asked for underlying problems beyond checkout so players cannot memorize the answer. The recovered latest-build response reports five new assignment families, 15 underlying problems and 220 investigation schedules. Earlier responses report six rotating business crises and 12 additional customer scenarios. Those counts belong to their reported builds; their complete contents and interactions have not been verified locally and must not be added together as a confirmed total.

The intended design is broader than random wording: vary the causal problem, independent evidence, stakeholder objectives, staffing, dependencies and consequences so a previously successful strategy can become unsuitable. Investigation must involve opportunity costs, while reasonable paraphrases of an instruction must receive equivalent interpretation and grading.

### An interconnected universe

The requested world extends beyond the map: the complete team photograph, Afterglow’s headquarters exterior, reception lobby, Product and Engineering offices and a fictional consumer ticketing website should all portray the same company. A prior response reports a “Visit Afterglow” gallery and downloadable artwork. That gallery and its larger team image were not verified in this checkout.

The consumer website is a fictional in-universe product, distinct from a marketing landing page for Launch City. The developer briefly requested a LinkedIn demo landing page, then explicitly said to continue the campaign plan and forget that page. Do not treat it as an outstanding implementation requirement from that exchange.

The visual goal combines the existing tropical, cinematic Sol Bay identity with richer playable workplace interactions. Visual spectacle should reinforce characters, company continuity and consequences.

### Twelve-level campaign direction

The recovered conversation proposed twelve levels across multiple workplaces, with increasing independence. The developer explicitly endorsed persistent consequences, live AI meetings, office politics, career stakes, different companies and realistic simulated PM tools. Titles below come from that campaign discussion; they are proposed missions, not twelve implemented levels.

| Level | Proposed title | Distinct learning and gameplay focus |
|---|---|---|
| 1 | Your First Monday | Understand a company, investigate an incident and lead the first sprint. |
| 2 | The VIP Request | Immersive customer discovery: interview, observe behavior and distinguish stated requests from needs. |
| 3 | Where Did Sales Go? | Diagnose misleading analytics and revenue changes. |
| 4 | Bet the Quarter | Choose strategic investments and defend allocation of company resources. |
| 5 | Make the Cut | Collaborate with design, test prototypes and define an MVP. |
| 6 | Ready for Friday? | Manage delays, scope changes, dependencies and expectations. |
| 7 | Did It Work? | Design experiments and decide whether to expand or stop a feature. |
| 8 | The Ghost Crowd | Handle a live operational crisis with incomplete information. |
| 9 | Six Days at the Port | Transfer PM judgment into logistics and an unfamiliar domain. |
| 10 | Accuracy Is Only the Beginning | Manage an AI product’s errors, oversight and accountability. |
| 11 | The Renewal | Navigate a proposed $120,000 enterprise renewal under commercial pressure. |
| 12 | The New Job | Independently navigate the first 30 days at an unfamiliar company. |

The campaign should not repeat Level 1 twelve times. A promise made early can affect a later relationship or release. Simulated Jira, Slack, analytics, spreadsheets and prototyping tools should support distinct work. Live multi-character meetings are intended to include disagreement and interruption, beyond the current two-colleague text discussion implementation.

The conversation reports a campaign PDF with 48 example endings. Those examples were not retrieved for this report, so no additional ending list is reconstructed. Repeated developer direction is to improve and validate Level 1 before proceeding to Level 2; “10/10” is a quality aspiration, not a verified score.

## 1. What the game is

**Launch City — Your First Monday** is a single-player, browser-based product management simulation set in a fictional Florida waterfront city. You play the new PM at Afterglow, a ticketing company. Your first assignment begins with a checkout that appears to fail. You must discover what actually happened, help customers, align a team, allocate a constrained sprint, defend your decisions at noon, and handle the consequences at Friday’s venue launch.

The core promise is: **practice product judgment by making decisions that visibly affect customers, colleagues and a launch.**

It combines four experiences:

- A narrative workplace simulation with messages, calls, competing demands and relationships.
- An evidence-based PM exercise with payment records, analytics, business economics, prioritization and release decisions.
- A walkable office with assignments, energy, project rewards and visual upgrades.
- A practice environment containing a product sense lab, interactive prototype and 18 standalone Case Studio challenges.

In the locally inspected source, the current playable career is Level 1. The city has three functional destinations. Later career levels are documented ideas, not a completed campaign. The game currently has no account system, multiplayer service, cloud save backend or paid inference requirement.

The likely audience is aspiring PMs, PMs rehearsing unfamiliar decisions, educators and people who prefer active practice to passive lessons. These are product positioning judgments, not evidence of validated market demand.

## 2. The universe and its identity

### Sol Bay

Sol Bay is the fictional Florida setting. The visual identity combines tropical waterfront light, teal water and shadows, coral and pink accents, palms, warm woods, chrome, stone and sunset nightlife. It gives operational work a memorable physical setting: a customer problem discovered in an office becomes a real guest waiting at a venue door.

The world is deliberately compact. It is a connected set of work environments rather than an unrestricted open-world city.

| Place | District | Purpose and current interactions |
|---|---|---|
| Afterglow HQ | Downtown | Walkable office; crew assignments; upgrades; workspace; business records; conversations; sprint preparation. |
| Mirage | Beach district | Meet Val; perform a 20-minute venue walkthrough; investigate the ticket flow; understand Friday’s entrance needs. |
| Support | Pier 8 | Meet Camila; review customer cases for 10 minutes; listen to a buyer for 15 minutes. |

Selecting a map pin previews a place. Entering it changes the actual location. Visits cost no game time and do not themselves award research evidence. The activities inside a location retain their own costs and evidence rules. This distinction prevents sightseeing from substituting for investigation.

### Afterglow’s business

Afterglow sells tickets for venues and keeps platform fees. A buyer pays $44 on the example order: $40 belongs to the venue, $4 is Afterglow’s fee, and $1.50 is processing cost. Contribution before overhead is therefore $2.50 per order. Ticket face value, platform revenue and contribution are different quantities.

Marcus wants quarterly platform fee revenue to grow from $120,000 to $156,000, a 30% increase. Mirage contributed 20% of the previous quarter’s fees. That makes the client influential, but its importance does not create engineering capacity or authorize a delivery date.

The company’s tensions create the narrative: growth versus reliability, sales promises versus technical feasibility, dashboard confidence versus payment truth, and shipping speed versus customer recovery.

## 3. Full recurring cast and character relationships

The full recovered recurring cast contains **15 named identities including the player**: 13 company-side identities—the player, Marcus, Sofia, Daniel, Vanessa, Camila, Jules, Alex, Javi, Cesarino, Christina, Joel and Joshune—plus Val as an external client and Rae as a private mentor. This corrects the earlier conversation’s shifting “10” and “12” cast totals as members were added. Simultaneously active autonomous slots are a separate design setting from total cast size.

The first table describes the locally verified base cast. The second restores the expanded cast from the planning conversation. Personalities are dramatic starting points, not rules that make every interaction identical.

| Character | Role | What they bring to the game | What the player must practice |
|---|---|---|---|
| Player / Gianni | New product manager | Owns the investigation, priorities, stakeholder communication and release agreement. The fresh state defaults the player name to Gianni. | Make decisions with incomplete information and accept the consequences. |
| Sofia Reyes | Head of Product | Noon review, product authority, coaching and end-of-week performance discussion. | Explain evidence, scope, trade-offs, approval and follow-up. |
| Marcus Cole | CEO | Growth pressure, premium-ticket ideas, fee economics and board forecast requests. | Separate growth hypotheses from verified revenue and communicate uncertainty. |
| Daniel Park | Engineering Lead | Device reproduction, estimates, technical ownership, releases and rollback. Office specialist for the device lab. | Respect capacity, supply a testable problem and assign technical authority correctly. |
| Vanessa Cruz | Sales Director | Mirage relationship and the proposed two-week VIP date. Office specialist for venue coordination. | Correct expectations without dismissing commercial needs. |
| Camila Torres | Customer Success | Buyer accounts, support cases, payment retry safety and recovery. Office specialist for support coverage. | Understand the buyer and give a safe, explicit next action. |
| Val Santos | Owner of Mirage | Door operations, guest queues, limited host availability and a practical guest-list trial. | Design around the client’s actual workflow rather than assuming a large feature is necessary. |
| Rae Morgan | PM mentor | Advice during coached play and later reflection in independent play. | Learn without handing the decision to a coach. |

### Expanded cast restored from earlier chats

| Character | Role and established characterization | Relationships and gameplay purpose | Source and implementation status |
|---|---|---|---|
| **Javi Doraz** | Software developer. The developer described him as exceptionally smart and stubborn enough to annoy people. | Adds technical judgment and friction. Can challenge a proposed solution, independently investigate and interact with everyone. Intellectual strength should not make every objection correct. | Explicit developer addition; a prior chat response reports integration. Not found in the inspected checkout’s contact system. |
| **Cesarino Montereal** | Project manager. Smart, organized in the developed description, and often overlooked by coworkers. | Surfaces dependencies, coordination and recognition problems. The player must hear useful evidence even when its owner has little influence. Christina’s former partner. | Name, role, intelligence and being overlooked explicitly requested. Integration reported elsewhere, not verified here. |
| **Christina Gracia** | Scrum Master. Snarky, witty and unfiltered in personal and professional situations. | Cesarino’s ex-girlfriend. Can call out dysfunction and challenge powerful colleagues. Their shared history creates context without predetermining agreement or hostility. | Explicit developer addition and relationship. Integration reported elsewhere, not verified here. |
| **Joel Clervant** | Charming know-it-all who tries to overshadow the player. The earlier assistant assigned the role Product Strategy Lead. | Competes for executive attention and influence; can challenge proposals, take credit or form an alliance. Distinct from Alex’s direct PM career rivalry. | Personality and competitive role explicitly requested; job title is an assistant-developed design choice. Integration reported elsewhere, not verified here. |
| **Joshune Substach** | Head of HR in the developed design; a contactable, autonomous HR character. | Handles staffing requests, dismissal/performance processes and difficult workplace situations, including harassment. Can act without player initiation as simulated time advances. | Developer explicitly requested HR, autonomy and this exact name. Latest recovered response reports Version 10 integration, not inspected locally. |
| **Jules Rivera** | Queer, nonbinary inclusion lead in the earlier proposed roster, outspoken on inclusion, accessibility, privacy and workplace fairness. | Raises questions about who is excluded, who is heard and what a policy or product exposes. Should have professional goals and relationships beyond identity. | Developer requested a new LGBTQ+ colleague with strong progressive views; name, pronouns/identity detail and role were developed by the earlier assistant. Reported in another build. |
| **Alex Cruz** | Rival product manager in the developed career design. | Can compete for promotion, outperform the player, challenge work, share or take credit and become an ally or adversary based on history. Vanessa has the same surname, but no family relationship is established. | Appears in the earlier assistant’s roster and subsequent career discussion. Expanded behavior is part of the developed vision; not verified in this checkout. |

### Joshune’s HR autonomy and authority

The developer’s explicit request was for a contactable HR colleague for more employees, firing someone and handling difficult situations such as sexual harassment, followed by a request to make her autonomous. The subsequent response describes staffing-shortage detection, coverage interventions, hiring approval or rejection, performance investigations and dismissal recommendations, private conflict/harassment/retaliation handling, multi-week follow-up and participation in the player’s performance recovery.

For the handover, those are the intended HR action families. Exact approval limits, escalation routes, staffing budgets and evidence requirements need verification in the separate build before becoming canonical implementation documentation. A PM requesting someone’s dismissal should initiate a review process rather than silently acquire unrestricted firing authority. Sensitive reports need restricted knowledge and private follow-up; they should not become office-wide gossip or reward the player merely for choosing a keyword.

### Character relationship map

- **Sofia ↔ player:** manager, review authority and accountability; autonomy does not remove the player’s central role.
- **Marcus ↔ leadership:** growth and funding pressure; forecasts must remain grounded in business records.
- **Daniel ↔ Javi:** engineering leadership and developer expertise; a natural space for evidence-based technical disagreement.
- **Cesarino ↔ Christina:** former romantic partners who remain professional coworkers; no other romantic pairings are established.
- **Joel ↔ player:** strategic influence and executive attention.
- **Alex ↔ player:** direct PM reputation and promotion competition.
- **Vanessa ↔ Val ↔ delivery team:** commercial promises, venue needs and actual delivery capacity.
- **Camila ↔ buyers ↔ team:** customer harm, safe instructions and verified recovery.
- **Jules ↔ organization:** access, inclusion, privacy and fairness across products and workplace decisions.
- **Joshune ↔ all employees:** staffing, conduct, confidentiality and employment processes.
- **Rae ↔ player:** a private advice channel; the earlier roster explicitly separates coaching from voting on the player’s career.

The requested new employees interact with each other and the existing cast, not only with the player. Do not invent extra family ties, romantic histories or reporting lines where the conversation did not define them.

### Cast configuration

An earlier build response describes a Cast screen with an organizational chart, active coworker limits, Auto/Kind/Driven/Adversarial/Off-duty behaviors and editable AI personality instructions. It initially described up to eight autonomous coworkers before further cast expansion. Treat that cap as historical configuration rather than the final full-cast limit. Cast customization must not lower promotion standards or make the same work easier to grade merely because fewer coworkers are active.

Relationships retain conversation and decision history. The game distinguishes rapport, trust labels, current reactions and skill assessment. A friendly exchange does not prove PM competence. Social conversation does not answer an outstanding work request. Disrespect can damage rapport; an apology can repair some damage without erasing the original event.

## 4. The locally verified Level 1 player journey

### Entry modes

**Start career** opens the full simulation. Coached play includes suggestions and Rae’s support. Independent play defers that coaching; the work assistant remains available. Repeated runs alternate the underlying checkout problem. Two independent runs unlock a comparison across both versions.

**Quick play** supplies the investigation and morning brief and lets the player try the final decisions in roughly two minutes. Its assessment belongs to that supplied example. It does not replace a career save.

**Case Studio** offers independent three-round challenges. These are distinct practice cases, not additional playable career levels.

### Monday: experience the problem

The initial clock is 09:10, stored as minute 550. Noon is minute 720, leaving 170 simulated minutes. The player tries checkout, sees an ambiguous result, and checks wallet and bank records rather than assuming whether money moved.

The identical-looking failure has two possible explanations:

| Fact | Checkout failure, variant 0 | Tracking failure, variant 1 |
|---|---|---|
| Purchase experience | Older-phone form fails before bank authorization. | Payment succeeds, but the confirmation event is missing; email can arrive late. |
| Wallet / payment truth | No paid ticket from the failed attempt. | A valid paid ticket can exist despite the apparent failure. |
| Starts in comparison | 2,000 | 2,000 |
| Earlier paid orders | 1,500 | 1,500 |
| Current app purchase events | 1,200 | 1,200 |
| Current settled orders | 1,200 | 1,500 |
| Business interpretation | 300 fewer orders; $1,200 fewer weekly platform fees in this sample. | 300 missing events; no order or fee loss established by that reporting gap. |
| Appropriate main investigation | Payment path and older-device behavior. | Order-to-event reconciliation and ticket delivery. |

This is the central teaching device: the same dashboard does not establish the same cause. The player must compare independent records and customer experience.

### Monday: investigate and communicate

Available activities include analytics, financial reconciliation, business documents, support records, buyer stories, engineering conversations and venue observation. Evidence is stored with a source and acquisition time. Private notebook text is available for reflection but does not directly affect scoring.

Messages, calls and workplace tools let the player ask authored questions or type their own words. Each normal sent reply costs five simulated minutes. A team-room discussion costs ten minutes. Meetings include a 15-minute engineering stand-up, 15-minute buyer call and 20-minute Mirage walkthrough. Completed meetings have free recaps.

Timed interruptions force explicit decisions. The player may need to protect a buyer from an unsafe retry, provide a forecast or verification plan, correct a printed date, or specify a technical test. Asking for a customer story is distinct from answering a request for a decision. Deadlines and unsafe instructions can remain consequential even if the final sprint looks good.

The clock advances through explicit actions, not real elapsed time. Walking, reading an already available view and waiting for inference do not automatically consume the morning. `G.spend` rejects spending past noon; the player can still edit the board when research time has run out.

### Noon: commit to a plan

The sprint board asks for three priorities, supporting evidence, measures, a safety limit, a review schedule and technical release ownership. Custom work can be written or imported from issues, but a persuasive label does not bypass scope, effort or owner rules.

The standard work options are:

| Work | Team-days |
|---|---:|
| Repair mobile checkout | 5 |
| Repair event tracking | 3 |
| Interview buyers | 1 |
| Pilot a guest list | 2 |
| Recover affected orders | 2 |
| Triage the backlog | 2 |

There are ten engineering team-days. Full VIP would take fifteen, so confirming it is not a feasible promise for this sprint. Other interpreted effects include rollback with a two-day floor and manual reconciliation with a one-day floor. Technical payment, tracking and rollback work requires Daniel as owner. Underestimated custom scope becomes preparation or investigation rather than a magically completed release.

At noon, the player must resolve the VIP promise and defend the fee forecast. A spoken or written date is not approval. A good handoff makes the approval boundary explicit and gives Sales and Engineering a shared understanding.

### Friday: respond to what actually shipped

The game moves to Mirage before doors open. Friday is a consequence scene, not a continuous simulation of every intervening weekday. The plan determines the observable payment and reporting state; the player then issues a release and crew instruction.

| Plan effect | Friday facts | Required operational response |
|---|---|---|
| Checkout patch in variant 0 | 1,480 settled orders and events; six duplicate charges. | Pause the affected release, investigate and contact affected buyers. |
| Rollback without checkout patch in variant 0 | 1,460 settled orders and events; no duplicates. | Keep the previous form live, monitor the remaining gap and verify receipts. |
| No effective payment repair in variant 0 | 1,200 settled orders and events. | Provide assisted checkout and prioritize the failing form. |
| Tracking repair in variant 1 | 1,500 settled orders and events. | Keep reporting live, verify receipts and avoid claiming a sales lift. |
| No effective tracking repair in variant 1 | 1,500 settled orders; 1,200 events. | Keep checkout open and reconcile missing events with reliable paid lists. |

A manual audit can support operations without repairing event collection. A prepared venue trial only survives into the Friday scene when the handoff is aligned. More conversion is not automatically a successful launch: duplicate charges can override the apparent gain.

### Review and learning

The ending shows what guests experienced, followed by Sofia’s review. The player can inspect the decision trace, individual team reactions and six skill ratings, and download a text work sample containing original work and simulated feedback.

Replay from noon changes commitments, forecast and Friday decisions. Replay Friday changes a smaller dispatch slice. Both preserve the original career. Alternate Friday free text uses guided interpretation and shows the understood instruction. A new career case replaces the current run after confirmation, can carry a limited amount of trust, and preserves comparison information. Level 2 is not yet playable.

## 5. The rules and assessment model

The simulation uses authored facts and deterministic JavaScript rules. It is not an economic agent simulation, an unrestricted AI world or a clinical or hiring assessment.

The six skills are:

1. Understand users.
2. Use evidence.
3. Set direction.
4. Lead delivery.
5. Align people.
6. Own outcomes.

Ratings run from zero to three. In the ending engine, two or more counts as meeting a skill for the readiness count. The implementation combines evidence acquired, evidence cited, selected or interpreted work, feasibility, economics, ownership, alignment, measures, guardrails and follow-through. It does not simply grade prose fluency or number of AI prompts.

The ordering of ending rules matters. A high average cannot erase an unsafe Friday instruction. Broadly, the ending engine checks the door response first, then unresolved unsafe requests, unrepaired conduct, the VIP handoff, missed callbacks, forecast quality, feasibility and technical ownership, then demonstrated skills. A justified delay can receive strong feedback. High rapport alone cannot substitute for correct work.

Important invariants:

- App events do not prove settled payments.
- Asking a question does not necessarily answer an urgent request.
- A commitment is not an approval.
- Recovery requested is not recovery verified.
- A task label is not a completed technical effect.
- Office rewards do not award career research or skill points.
- Practice and replay must not overwrite career state.
- Generated prose must not determine the canonical ending or skill scores.

## 6. The office game within the career

The office adds a visible management loop: accept a project, assign specialists, work, resolve scope changes, manage energy, collect rewards and improve the room. It shares Monday’s clock, so it competes with research time even though its rewards do not change the PM assessment directly.

Initial office state: version 1, layout 2, 350 funds, level 1, no completed projects or upgrades, and 85 energy per crew member.

| Project | Work needed per job | Reward |
|---|---:|---:|
| Get the crew Friday-ready | 20 | 450 funds |
| Build a better handoff | 25 | 600 funds |
| Make room for the next launch | 30 | 850 funds |

Each project has device lab, support rota and venue checklist jobs. Daniel, Camila and Vanessa specialize in those jobs respectively. Each person can hold one assignment, and each job has one assigned owner. A ten-minute work block advances assigned incomplete jobs when workers have at least 25 energy. Specialists add ten work, other assignments add six, and each working person loses nine energy.

A five-minute break restores 22 energy, or 32 with the lounge, capped at 100. The first project introduces a scope request: protect the agreement or add five required work to each task for 200 additional funds. Completion must be collected to receive the reward. Collection records the project once and increases office level up to level 3.

Upgrades: Green corners costs 150 at level 1; Recharge lounge costs 450 at level 2; Launch studio costs 800 at level 3. The studio multiplies all crew work throughput by 1.5. The remaining 30-work project takes two specialist work blocks instead of three, saving ten minutes and nine energy per specialist. Forecasts and work execution share the same multiplier.

Coworkers have ambient routines: obstacle-aware walking, typing, coffee, phone checks and short chats. These are visual behavior. They do not perform career work, restore energy or advance the clock. Routines pause in dialogs, outside the office, on hidden tabs and with reduced motion. Movement uses WASD or arrow keys; E interacts near a target, and click controls provide another route.

## 7. Why AI is used

AI makes conversation and work rehearsal more flexible than a fixed menu. It lets players explain a proposal in their own words, ask follow-ups, hear a character respond, draft a ticket, challenge an assumption and receive concise coaching.

Its strongest role is **language around a stable simulation**. The coded game supplies the facts and consequences; the model supplies a variable expression or interpretation within allowed fields. This allows useful open-ended practice while keeping the assessed world inspectable.

Current uses include character dialogue, social conversation, team discussions, mentor interactions, editable work drafts, interpretation of some custom proposals and replies, case drafting and feedback, and Sofia’s optional end-of-week review. Some generated classifications can feed an allowed simulation action after validation. Therefore, “AI never influences play” would be inaccurate: the important boundary is that the model does not directly own canonical evidence, scores or arbitrary state changes.

AI-generated artwork is also part of the asset workflow. `office-art-direction.md` records the image generation briefs and retained source images for environments, cast, props and animation sheets. This is separate from runtime text inference.

## 8. Which AI, and how it works

| Mode | Implementation | Practical implications |
|---|---|---|
| Guided | Authored dialogue, rules and templates; no language model required. | Immediately playable; also the fallback for unsupported or rejected generation. |
| Browser Qwen | `Qwen2.5-3B-Instruct-q4f16_1-MLC` through bundled WebLLM and a Qwen compute module. | About 1.8 GB of model data downloaded initially; WebGPU and `shader-f16` support required; browser caching uses IndexedDB. |
| Chrome built-in AI | Browser `LanguageModel` API when availability permits. | Availability and model download depend on the browser and device. Source does not pin a specific underlying model name. |
| Local Ollama | Local chat model at `http://127.0.0.1:11434/api/`; suggested model `qwen2.5:3b`. | Requires a separately running local service and browser access to it. Model discovery excludes reported remote/cloud entries. |

No cloud inference API key is required. The game does not ship model weights inside the standalone HTML. Downloading weights still requires network access on an uncached first run. A saved career can reopen without an active model and require reconnection.

`dist/ai.js` owns provider setup, inference, cancellation, output parsing and common validation. It requests structured JSON with allowed string fields and enums, bounds output sizes, uses constrained response formats where supported, and checks numeric grounding in conversation and group outputs. Call sites add task-specific acceptance checks and fallbacks. Long prompts are excerpted. Requests have timeout and cancel paths.

These checks reduce errors; they do not prove semantic truth. Numeric validation is not a full entailment system, and natural-language intent matching can misread a player. Daniel and Camila's critical checkout replies also reject contradictory payment/ticket claims and fall back to authored case facts. Typed final decisions stage the actual AI or guided interpretation for review, correction and confirmation before committing. Provider labels and guided labels make the current response source visible. A last scripted direct reply can be regenerated after connecting AI without spending another turn or duplicating rapport effects.

Sofia’s review is especially restricted. `Outcomes.evaluate` first fixes the ending, consequence, people and next step. `reviewai.js` passes an authored summary into a constrained two-part coaching request; it excludes raw player messages, custom task names and private relationship scores. Strict validators reject unsupported quantities, claims or directions. Accepted wording is saved with the week; rejection uses a guided review. Generating a later review does not rescore the run.

## 9. Voice, privacy and local data

Voice input, voice output and language-model inference are separate systems. `mic.js` uses browser speech recognition. The player can choose on-device recognition where supported or browser-selected recognition. Browser recognition may send audio to its provider. On-device English recognition may require a language-pack download. The game does not save audio; transcripts become saved game text.

Automatic call turns send after a speech pause or Send now. The mic pauses during answers, can be interrupted with My turn, and stops on navigation or hiding the tab. Dictation in drafts lets the player review before sending. Spoken date commitments still require confirmation. Character speech uses browser speech synthesis and installed voices where available.

Career state and drafts live in browser storage. There is no account-based sync or centralized save service. The principal career key is `launchcity.local.l1.ai2`, preferences use its `.options` suffix, and `launchcity.local.ai.last` remembers the provider type. Model cache and career save storage are distinct. Keep the same browser profile and origin/file location to improve resume reliability; clearing storage can remove progress.

Local transcripts, imported text and work-sample exports can contain the player’s words. The application’s local architecture does not mean every browser speech provider is local. Future privacy copy should preserve that distinction.

## 10. How it can be better than alternatives

The repository supports a differentiated design argument. It does not contain evidence establishing that Launch City improves learning, retention or job performance more than named competitors.

| Alternative format | Launch City’s potential advantage | What remains to prove |
|---|---|---|
| Passive course or article | Players investigate, choose and observe consequences. | Whether active practice produces better transfer to real PM decisions. |
| Fixed quiz | Two identical-looking failures require different diagnoses; evidence and operational follow-through matter. | Whether players learn the principle rather than memorize a branch. |
| Generic AI role-play | Stable payment facts, capacity rules, observable consequences and inspectable assessment. | How reliably generated dialogue stays grounded across devices and prompts. |
| Traditional management game | PM-specific evidence, revenue reasoning, stakeholder alignment and release safety. | Whether the office loop strengthens rather than distracts from that learning. |
| Interview answer rehearsal | A connected customer-to-launch scenario, work artifacts, and adverse outcomes. | Whether work samples and feedback are useful to learners and educators. |

Other strengths include immediate guided access, optional local inference, no required paid model service, isolated counterfactual replay, visible decision traces and a portable standalone build.

Current weaknesses include substantial model download size, browser and hardware variability, heuristic interpretation, a single career level, limited evidence of accessibility quality and no demonstrated learning efficacy. The shared clock creates a notable design tension: office improvement can consume time needed for research without improving skill ratings.

Recommended positioning: “An interactive PM workplace simulation where you investigate evidence, lead a team and see the consequences of your launch decisions.” Avoid unsupported claims such as “proven better than courses” or “certifies PM readiness.”

## 11. Developer handover: locally verified architecture

### Stack and runtime

The application is vanilla HTML, CSS and JavaScript. There is no npm install or application framework build step. Despite its name, `dist/` is the editable source directory. Feature modules use globals and closure-based APIs, and script order in `dist/index.html` is an integration contract.

`main.js` owns the active state, routing, dialogs, rendering, persistence and event delegation. It exposes `window.G` with shared functions including `spend`, `gain`, `record`, `render`, `save`, `go`, `modal`, escaping and relationship hooks. Feature modules operate on the passed state and call these shared functions.

The application often replaces view HTML during render. New controls should follow the existing delegated `data-a` action pattern and module input conventions. Preserve drafts and scroll behavior when rerendering. Escape user and generated content before inserting it into HTML; do not assume structured model output is safe markup.

### Module map

| Source | Responsibility |
|---|---|
| `main.js` | Fresh state, read/save, game clock, screens, shared API, action/input routing. |
| `ui.js` | Common visual helpers, portraits/icons and radio UI/audio infrastructure. |
| `bundles.js`, embedded data in `index.html` | Load compressed third-party runtimes and compute/parser resources. |
| `ai.js` | Local provider discovery/setup, structured inference, cancellation and common validation. |
| `chat.js` | Six contacts, topics, free text, conversation memory, direct replies and provider labels. |
| `culture.js` | Relationship signals, event history and team reactions. |
| `huddle.js` | Two-colleague team-room discussions. |
| `director.js` | Time-sensitive requests, coaching, relationship hooks and interruptions. |
| `desk.js` | Workspace tools, documents, data, email, issue drafts and workbook activities. |
| `incident.js` | Initial checkout investigation and receipt/payment checks. |
| `flow.js` | Story presentation, calls, financial trace and voice/audio coordination. |
| `sprint.js` | Sprint board interactions and handoff to planning. |
| `plan.js` | Work effects, effort/ownership rules, noon responses, Friday facts, six-skill assessment and export. |
| `oncall.js` | Operational controls and interpretation for the final decisions. |
| `outcomes.js` | Deterministic ending priority, team response summaries and decision trace. |
| `reviewai.js` | Constrained optional manager-review wording. |
| `debrief.js`, `rewind.js` | Ending UI, work sample integration and isolated alternatives. |
| `sense.js`, `prototype.js` | Product sense rehearsal and independent interactive fixtures. |
| `casesA.js`, `casesB.js`, `studio.js` | Original practice catalog, imports, three-round runs and feedback. |
| `work.js` | Scoped work assistant, draft history and explicit insertion. |
| `mic.js` | Recognition, dictation, call-turn lifecycle and permissions. |
| `city.js` | Preview, location, visit scenes and existing activity links. |
| `office.js` | Office contracts, assignments, energy, rewards, upgrades and player controls. |
| `office-scene.js` | Office world rendering, obstacles, targets and placement. |
| `office-life.js` | Ambient actor routines, navigation, animation and pause lifecycle. |

Most features have a matching CSS file. Assets and separate font licenses live in `dist/assets/`.

### State and persistence contracts

The initial career is version 2 and includes `variant`, `player`, `min`, `phase`, `page`, `vip`, `met`, `read`, `ev`, `log`, `notes`, `meetings`, `events`, `spot`, `started` and `intro`. Feature state is often created lazily. Major extensions include chat/drafts, plan, relations/culture, alerts, assistant history, studio runs, practice notes, prototype state, office, city, saved review and `weekHandoff`.

The main progression is `play` → noon/planning progression → `friday` → `done`. Read the routing and submit handlers before adding a phase; many controls explicitly require `play`.

`save()` avoids persisting temporary quick-play and replay states through the parked/original-week guards. Preserve this protection in every new feature. Copy nested data when replaying; shallow copies alone can leak relationship histories or plan changes into the career.

`weekHandoff` is continuity data for a later level. Keep prior promises, actual noon messages and approval status separate. It records dispatch observations, not proof that every recovery action has finished. Studio survives a new career case; office progression restarts with that career. Work assistant history retains the last 12 career drafts and the latest four practice drafts separately.

For migrations, follow existing lazy initializers and add tests with minimal old version-two saves. Do not reset the full career to introduce an optional field. `saves.js` validates core state and important feature containers before rendering, preserves a `.backup` last-good save and archives damaged bytes under `.damaged`. Invalid primary data recovers from a valid backup or offers an explicit fresh start without silently deleting the original. Saves compare the loaded snapshot against disk; Web Locks serialize the comparison and write in supported browsers. Without Web Locks, stale-data checks remain but players should use one tab. Settings can download the current career. Pending typed decisions are drafts and survive reload.

## 11A. Developer handover: reconcile the vision with the code

**Do not implement the expanded cast by merely adding names to `Chat.people`.** The current system enumerates six contacts across messages, relationship summaries, endings and review navigation. The planned company needs stable character IDs, a central roster, independent role/authority/knowledge definitions, per-person schedules and memory, configurable activity and cross-character interactions.

| Area | Verified in this checkout | Recovered expanded direction / separately reported work | Developer handover action |
|---|---|---|---|
| Roster | Six direct contacts, player, Rae. | Jules, Alex, Javi, Cesarino, Christina, Joel and Joshune. | Locate the later source package; compare its roster and migration before changing this checkout. |
| Autonomy | Visual office routines and rule-driven interruptions. | Independent work, objections, negotiation, information exchange and HR action. | Separate visual movement from authoritative agent actions; validate knowledge, authority and capacity. |
| Career | Week review, limited trust carry and handoff snapshot. | Salaries, promotion interviews, rival competition, PIPs, offers, layoffs and firing. | Define persistent employment state and fair eligibility; preserve causal explanations. |
| Problems | Two checkout/reporting variants. | Multiple crisis/assignment families and more underlying problems. | Recover exact scenarios and evidence schemas; test novel diagnoses rather than just shuffled text. |
| Company universe | HQ, Mirage, Support and office assets. | Whole-team photo, exterior, lobby, departments and fictional ticket website. | Reconcile visual identities and asset provenance across packages. |
| Meetings | Two-colleague room; individual voice calls. | Multi-character conversations, interruption, autonomous coworker exchanges. | Preserve turn-taking, mic cancellation and per-person knowledge. |
| HR | No Joshune contact or HR subsystem located. | Autonomous staffing and confidential case handling. | Verify separate implementation, permissions, privacy and multi-week follow-up. |
| Guidance | Independent mode defers Rae. | Help available when needed, including coworkers, without a score penalty for seeking advice. | Resolve the intended mode policy and document it consistently. |
| Distribution | Standalone HTML and source ZIP. | Chat-reported Mac launcher, hosting ZIP and later versioned downloads. | Inspect actual archives; do not assume matching filenames mean matching versions. |

### Recover and integrate in a controlled order

1. Obtain the latest chat-produced source archive and its retest/logic notes through authorized attachments. Historical sandbox download links refer to that conversation’s environment; they are not paths in this workspace.
2. Compare the later source tree with the current checkout and any isolated worktrees. Record which feature version is intended to be authoritative.
3. Build a feature inventory with source paths and executable tests. Earlier claims of 59 source suites or 43 packaged suites are historical reports, not the 21 suites executed for the original local report.
4. Reconcile the roster and save schema before importing career or autonomous systems. Retain IDs and migrations so relationships do not vanish or become attached to the wrong character.
5. Verify workload scheduling, knowledge sharing, refusal, promotions and HR processes through causal scenarios. Test equivalent typed and button instructions, negation, missed deadlines and sensitive-case access.
6. Rebuild one release from the selected source and test that artifact. Keep Level 2 on hold until Level 1’s intended behavior has been reconciled and playtested.

### Related local speech work

A separate recovered Codex thread, “Launch City — local neural character…”, reports an isolated review implementation of opt-in **Kokoro-82M** local speech using `kokoro-js`, ONNX q8 and a WASM worker. It describes seven fixed presets, asset caching, interruption handling and installed-system-voice fallback. This is a speech model, separate from Qwen’s dialogue generation and browser recognition.

That work was developed in a separate local checkout with a `LOCAL-SPEECH-INTEGRATION.md` note. Its final response says the work was not merged, pushed or deployed and that live audio/offline/performance validation remained unverified. This report has recovered the thread’s description, not independently verified that checkout. Treat it as another integration candidate, not as the speech engine currently active in this checkout. The fixed seven-voice mapping also needs an explicit policy for the expanded cast.

## 12. Run, test and package

From the repository root:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000/dist/` in desktop Chrome. Guided mode should work immediately. The standalone file can also be opened directly, subject to browser-specific storage and feature behavior.

The project documents Node.js 22+ for tests. There is no package installation step.

```sh
node tests/run.cjs
python3 build.py
```

To create both distributable HTML and a source ZIP, use an explicit output folder:

The output directory is optional. `--zip` can appear before or after it:

```sh
python3 build.py /tmp/launch-city-release --zip
```

With no arguments, the HTML is written to the repository root. The build embeds referenced CSS, scripts and CSS image/font assets. Compressed WebLLM, compute and PDF runtime payloads are already inside `dist/index.html`. Font notices are appended. Assertions check for remaining external source/asset references and selected unwanted path/key strings; they are not a full security or release audit.

The ZIP includes source, assets, offline tests, top-level documents, the `docs/` handover and GitHub check configuration. Run `node tests/run.cjs /tmp/launch-city-release/Launch-City-Level-1-AI.html` to check every offline source suite plus the standalone integration, ending and voice flows. GitHub Actions runs that command after building both artifacts.

Optional live tests require a local Ollama service with `qwen2.5:3b`. `live.cjs`, `social-live.cjs`, `model.cjs` and `work-live.cjs` are separate live checks. `LAUNCH_CITY_LIVE=1 node tests/full.cjs` adds the application-handler connection/reply path, and the same environment flag enables the optional real-model review check in `reviewai.cjs`. Follow existing local-only guidance.

Packaged HTML can be supplied as the first argument to `full.cjs`, `endings.cjs` and `voice.cjs`, for example:

```sh
node tests/full.cjs /tmp/launch-city-release/Launch-City-Level-1-AI.html
```

## 13. Verification performed for this report

All **21 non-network test files passed** against the current source: chat, city, culture, desk, director, endings, full, incident, office-life, office, oncall, outcomes, plan, prototype, reviewai, rewind, sense, sprint, studio, voice and voiceout.

Notable exercised coverage includes both complete career branches; 450 outcome combinations; 165 replay dispatch comparisons; 72 prototype configurations; 36 operational dispatch combinations; 49 isolated director scenarios; all 18 studio cases; migration, save reload, draft protection, career/practice separation and mocked model/speech handling.

Verification environment: Node `v18.20.5`, Python `3.13.1`. Passing here does not replace the documented Node 22+ release check. These are DOM-stub and functional checks. This report did not run a visual browser session, real WebGPU download/inference, Chrome built-in model, real Ollama, hardware microphone, screen-reader audit or deployed-site check. PDF testing includes a stub parser path rather than exhaustive real-document coverage. The root distributables were present but were not rebuilt or compared byte-for-byte during this documentation task.

The workspace already contained modified source, documentation and untracked city assets/tests. They were preserved. The report is based on that working tree; a release should identify its exact commit and generated artifacts.

## 14. Maintenance risks and practical next steps

| Priority | Item | Why it matters and suggested action |
|---|---|---|
| High | Release reproducibility | Argument parsing and source/packaged checks are covered. Continue producing artifacts from an identified commit and retaining build verification for each release. |
| High | Career integrity | Keep migration and nested-copy replay tests whenever state changes. An alternate playthrough must never become the career record. |
| High | AI grounding and interpretation | Preserve allowed schemas, evidence scoping and guided fallback. Add regression cases for plausible but incorrect interpretations. |
| High | Browser and voice verification | Test target Chrome, on-device availability, permissions, cancellation and tab hiding on real hardware. |
| High | Accessibility and onboarding | Audit focus after full renders, keyboard-only navigation, dialog behavior, labels, contrast and reduced motion. Explain that office time competes with research. |
| Medium | Handover packaging | Keep `docs/` and check configuration in the verified source ZIP manifest as the documentation grows. |
| Medium | Maintainability | Large modules such as chat, plan and desk have coupled UI and rules. Extract pure rule functions incrementally and keep existing integration checks. |
| Medium | Durable save contract | Retain validation, stale-tab protection, backup recovery and download checks. Define field ownership and migrations before adding levels or cloud sync; add restore/import if product scope requires it. |
| Medium | Content extension | Author one new original level with evidence, authority, adverse cases, outcome trace and a usable handoff before expanding the map extensively. |
| Medium | Asset governance | Retain runtime/font notices and source-generation records; verify release asset rights and provenance. Existing art-direction references are production history, not permission to reuse third-party branding. |
| Research | Learning efficacy | Measure baseline and follow-up performance on unseen cases, time to first meaningful decision, replay use and player understanding of the two failure modes. |

No implementation changes are implied by this priority list. These are recommendations derived from the inspected code and documentation.

## 15. Safe change recipes

**Add a character:** define identity and authored facts; add contact routing, portrait references, conversation topics and role boundaries; integrate relationship events and timed requests only where needed; update team views, prompts, outcomes and tests. Several modules enumerate the six existing contacts, so changing only `Chat.people` is insufficient.

**Add a city destination:** extend `City.places`, validate location and scene handling, add view/assets and activities with explicit costs, preserve preview versus arrival, and test visit/reload/return paths. Entering a destination should not silently award evidence.

**Add a sprint effect:** define default scope, owner, minimum effort, feasibility, observable Friday effects, operational response, assessment implications and exported explanation. Update `Plan.sceneAPI` consumers and ending tests together. A cosmetic task title must not unlock the effect.

**Change AI providers:** work through `ai.js`; maintain structured outputs, local/provider labeling, cancellation, timeout and guided fallback. Check every caller that expects an allowed classification or callback. Re-test late reply replacement so it cannot spend time or change rapport twice.

**Add a career level:** begin with a customer task the player can try; create independent evidence sources and a constrained decision; specify ownership and adverse outcomes; consume a copy of `weekHandoff`; keep approval and commitments separate; give the player an explicit next check. Case Studio content alone does not implement a new career level.

## 16. Release checklist for the developer

1. Review the full working tree and identify the intended release commit.
2. Run the non-network suite on Node 22+ and relevant local-model checks.
3. Play both variants in guided mode; check the critical Friday adverse outcomes.
4. Check real voice permissions, cancel paths, tab hiding and reduced motion.
5. Verify keyboard navigation, focus and visual layout in the target browser.
6. Load an older save; complete and replay a run; confirm the original career survives unchanged.
7. Build to an explicit output directory; run integration tests against that HTML.
8. Review the ZIP contents, include the handover if needed, and retain licenses/notices.
9. Open the standalone artifact from its intended distribution location and verify resume behavior.
10. Publish release notes that distinguish implemented features, optional model requirements and roadmap items.

## 17. Evidence and reading order

This report combines repository analysis with recovered game-planning chats. No external competitor research or market claims were used. The historical assistant’s build and test claims are attributed to the developer's Product Manager Simulator planning conversation and are not counted as tests performed for this report. That conversation established the additional employees, HR remit and autonomy, Joshune’s name, inclusion lead, new assignment families, termination stakes and campaign direction. Private conversation links, message identifiers and local checkout paths are omitted from this public handover.

The following files are the primary maintenance references:

- [README](../README.md): player instructions, modes, local AI, voice and build usage.
- [Future levels](../FUTURE-LEVELS.md): original exercise policy and continuity requirements.
- [Contributing](../CONTRIBUTING.md): collaboration and verification expectations.
- [Art direction](../office-art-direction.md): generated asset history and production notes.
- [Main runtime](../dist/main.js): state, clock, routing and persistence.
- [Planning and skills](../dist/plan.js): mechanics, feasibility, Friday facts and assessment.
- [Outcomes](../dist/outcomes.js): ending precedence and deterministic results.
- [AI adapter](../dist/ai.js) and [review generator](../dist/reviewai.js): generation boundaries.
- [Office](../dist/office.js) and [city](../dist/city.js): current world interactions.
- [Integration tests](../tests/full.cjs) and [test harness](../tests/harness.cjs): executable examples and their testing limits.
- [Build script](../build.py): standalone and ZIP assembly.

Recommended first reading for a new maintainer: README → this report → main.js → plan.js → outcomes.js → tests/full.cjs → the feature module being changed.
