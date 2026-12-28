# Launch City — Your First Monday

> A playable product management simulation: investigate a broken checkout, lead a fictional team, and live with your launch decisions.

For the complete game design, AI architecture, rule explanations and developer handover, see [Game report and developer handover](docs/GAME-REPORT-AND-DEVELOPER-HANDOVER.md).

**Contributors welcome.** Help build new scenarios, improve accessibility, test local AI, or make the office more alive. Start with [Contributing](CONTRIBUTING.md), browse [starter issues](https://github.com/Giannicarducci/launch-city/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22), or suggest an idea. If you enjoy the project, give it a star and share it with a PM, designer, educator, or developer.

## Play in a minute

Download [Launch-City-Level-1-AI.html](https://github.com/Giannicarducci/launch-city/releases/latest) and open it in desktop Chrome. Choose **Quick play** for a short introduction or **Start career** for the full simulation. Guided mode works without an AI download.

To work on the game locally:

```sh
git clone https://github.com/Giannicarducci/launch-city.git
cd launch-city
python3 -m http.server 8000
```

Open `http://localhost:8000/dist/`. The editable JavaScript, CSS, HTML, and assets are in `dist/`; despite its name, this is the source directory. There is no npm install step. Python 3 builds the standalone file; Node.js 22+ runs the checks.

## Help shape Launch City

Level 1 is free to play. A one-time $69 purchase through Stripe will unlock Level 2 and all later levels as they are released. There is no subscription. Paid levels and checkout are not available yet. See [access and payments](FUTURE-LEVELS.md#access-and-payments) for the implementation requirements.

We welcome code, playtesting reports, writing, UI and accessibility improvements, and ideas for future levels. Current opportunities include keyboard navigation, clearer onboarding, save compatibility, and original PM scenarios. Level 1 is playable; later levels are a roadmap. See [future exercises](FUTURE-LEVELS.md).

Project code is available under the [MIT license](LICENSE). Bundled third-party runtimes and fonts retain their own licenses and notices.

Start by opening the standalone HTML in a current desktop Chrome browser. The source version also runs from dist/index.html. No account or paid service is required. Keep the same file location and browser profile for the best chance of resuming local saves. Changing location, clearing browser data or private browsing can affect saved work. The original release has a separate save.

Career saves keep a last-good local backup. A stale tab stops saving and offers to download its work or load the newer career. Supported browsers serialize writes with Web Locks; browsers without that API still check for stale data, and should use one game tab at a time. Damaged saves recover from a valid backup when available; otherwise the game preserves the data and asks before starting fresh. Settings includes Download career backup.

## Visiting Sol Bay

Open City in the dock. Select a map pin to preview a place, then choose Enter HQ, Visit Mirage or Visit Support. The map keeps your current location separate from the place you are previewing. Entering a location is free; each activity displays its own existing time cost.

- Afterglow HQ opens the walkable office, crew assignments, business records and sprint preparation.
- Mirage has a new venue-entry environment, conversations with Val, the 20-minute entrance walkthrough and the checkout investigation.
- Support has a new Pier 8 operations-room environment, conversations with Camila, the 10-minute case review and the 15-minute buyer call.

Use Back to city to choose another destination or Return to HQ to bring your research back to the office. Ending a conversation started during a visit returns to that destination. Completed meetings have a free recap. Visiting a place and recording evidence are tracked separately; research is only recorded through the original activities. All visits, findings, drafts and conversations resume with the career save. Practice stays separate.

## The playable office

The office uses detailed full-body versions of the original cast, a cinematic waterfront interior, and matching upgrade artwork. The original portraits remain in conversations and the Team inspector.

Choose HQ from the original checkout opening to enter Afterglow's office. Move with WASD or the arrow keys, and press E near a marked person or workstation. You can also click any marked station or teammate. Walking does not advance the game clock.

In Projects, accept an office project and assign Daniel, Camila and Vanessa to jobs. Each person can own one job at a time; specialists make faster progress. Work advances the existing career clock by ten minutes and spends crew energy. A five-minute break restores energy. Resolve the venue's scope request before continuing, then collect a completed project to earn office funds and unlock the next office tier. Office upgrades visibly furnish the room; the lounge improves recovery, and the launch studio improves work throughput.

Coworkers follow live routines: they walk around the furniture, work at their own desks, take coffee breaks, check messages and pause for short chats. Assigning work brings them back to their stations, and low energy sends them toward the lounge. Click a moving teammate or walk nearby and press E. The moving name labels follow each person. Ambient routines do not consume game time, award work progress or restore energy; use Work and Break for those decisions. Routines pause in dialogs, on other screens and when the browser tab is hidden. Reduced motion in Settings or your device stops autonomous movement.

The office shares Monday's time limit. Your evidence, conversations, sprint decisions and Friday rollout still determine the original PM outcome. Office projects fund workplace improvements; they do not award evidence or change the skill assessment. Your desk opens the existing workspace and checkout tools, the sprint board leads to the noon brief, and teammates retain their original calls and trust histories. PM briefing opens the previous HQ overview with its current next step.

Office state is added lazily to the existing version-two career save. Older saves keep their evidence, drafts, conversations, trust and reviews. Office progress resumes with that career; restarting the level starts a fresh office. Quick play and replay stay isolated. This workspace is an extended copy of the Desktop source; the Desktop files were not changed. Browser saves remain tied to their original browser/location, so opening a new localhost address or moving a standalone file may start a separate save.

Run `node tests/office-life.cjs` for routine, path, pause and state-isolation checks. Run `node tests/office.cjs` with Node 22 or later to check migration, project decisions, assignments, fatigue, upgrades, reward collection and practice isolation.

## The assignment

You're the PM at Afterglow, a fictional ticketing company. Choose Start career and try buying a ticket. When the screen goes blank, use the wallet and bank records to work out what happened. Compare app events with orders. Take calls and speak or type your own replies. A colleague asking for a decision needs an answer. Ask for a buyer's story separately.

You have 170 simulated minutes before noon. Drag three priorities onto the sprint board, attach evidence and set release limits. Handle a request for a launch date and manage Friday's rollout. The closing scene shows what the guests experienced. Choose Sofia’s review to get feedback and save a work sample.

When you type or dictate a final decision, review the interpreted action before confirming. You can correct the action or edit your wording. Confirm action locks the decision; generating an interpretation does not change trust or the outcome. Suggested controls still apply the action shown on their buttons.

## Endings and practice

Choose Quick play on the home screen to try the final three decisions in about two minutes. Checkout patch and Tracking repair provide different facts. The morning brief and evidence are supplied. Scores on Quick play describe that combined example. Your existing browser career stays separate throughout practice.

At Mirage, the closing shot shows what happened to guests. Choose Sofia’s review. When a local model is connected, it writes feedback about the decision and sets a next step. The simulation determines the project result, individual relationships, skill ratings and next assignment. These remain fixed if you later generate an AI review. A generated review is saved with the week.

If no model is connected or the reply fails validation, the review is labeled Guided. Connect from Enable AI review, then choose Generate Sofia’s review. AI language can still be wrong. Check the decision trace in Why?. A replay does not overwrite your career record.

- Why? shows the customer and business impact of your actual choices. New runs include a checkpoint before the noon commitment. Replay from noon to change the promise, forecast and Friday instruction, then compare with your original review. Use End replay to return.
- Replay Friday is a smaller experiment with the same facts, workload and prior commitments. Use the release and crew controls or type a different instruction. This alternate dispatch uses guided interpretation and shows what it understood. Older finished saves reconstruct Friday from the history where available.
- Team separates rapport change, trust and a teammate’s response. Open Trust history to inspect individual events. High rapport never substitutes for a skill.
- Skills contains your evidence, coaching and optional practice notes. Work sample downloads a text file including the review, decision trail, individual reactions, original work and skill ratings. It can contain your words. Review before sharing.
- A new week replaces the current career run after confirmation. It can preserve a little trust and a comparison with the prior review. The saved outcome also keeps the VIP promise, forecast, pilot and buyer follow-up for future continuity. Level 2 is not playable yet.

## Voice calls

1. For unscripted conversation, use Enable AI and wait for AI on. Guided mode uses scripted replies with the same voice controls.
2. At HQ, choose a teammate. You can also choose Call from a message thread. Start voice opens a mic choice the first time. Allow microphone access when the browser asks.
3. Speak in English when Listening appears. Pause for about two seconds to send. Send now ends your turn early. Each sent reply costs five game minutes. The mic pauses while the character answers, then reopens. Use My turn to interrupt, Edit to keep a draft or Stop mic to discard unsent speech. A date commitment still needs confirmation.
4. End call, switch pages or hide the tab to stop listening. Returning to the game never starts the mic on its own. Use the gear beside Start voice to change the speech engine. The selection lasts until reload.

On this device requires local recognition and an English language pack. The download is optional. Use browser mic lets the browser choose its speech provider, which may receive your audio and may require internet. The game uses the browser speech interface and does not save audio. Transcripts are saved with the game. A selected AI engine sees text. The speaker control uses installed English voices where available. Microphone input, character voices and AI generation are separate.

In Messages, Team room, Mentor and Say it yourself during the final decisions, choose Dictate and review before sending. Existing drafts on calls are also dictation only. Clear or send a draft to enable automatic turns. If microphone access fails, check the site permission and the Mac microphone permission for Chrome. You can always type or use system dictation in the text box.

## Career options

A coached run includes suggestions and Rae’s advice. Go independent to defer coaching. Each version still offers the work assistant. Rerunning switches between two underlying problems. Two independent runs unlock a comparison across both versions.

The career opens with a prologue explaining your PM role, the noon assignment, Friday’s launch, time costs, navigation and office controls. Its first-task button takes a new player straight into the checkout investigation. Existing careers keep their current work and page. Read it again through How to play → Read the prologue. Orientation is free, works offline and does not enable coaching in an independent run. Case Studio is hidden from player navigation; its internal practice module and existing saved work remain intact.

The Player status badge shows your PM level and personal energy throughout the career. Open it for energy, time remaining, selected team-days, relationship-based team trust, recent growth and six attributes: Discovery, Analysis, Prioritization, Alignment, Delivery and Learning. Unique work milestones earn experience once per case; reopening a screen earns none. Experience from completed weeks carries into the next case; restarting an unfinished week keeps only experience banked from earlier completed weeks. These attributes track practice, while Sofia’s existing assessment evaluates decision quality.

Personal energy follows active game time. Reading, walking and free navigation do not drain it. A five-minute personal break restores up to 20 energy and uses the same morning clock; office team breaks also restore personal energy. Energy is a wellbeing indicator and does not lock actions. Player progress resumes with the version-two career save, including older careers with existing research. Quick play, replay and Case Studio do not change it. Run `node tests/player.cjs` for progress, energy, rest, save migration and practice isolation checks.

New coached careers include Rae’s guided start: meet the team, try checkout, compare app events with bank orders, ask a teammate for a finding, and write one task with observable acceptance criteria. Rae gives a short action, its purpose and feedback as you work. Highlighted controls and free links help you find the next action. Research counts in any order; the guide does not choose a diagnosis, priority, promise or launch decision. Reading and navigating coaching cost no game time; research and conversations keep their displayed costs.

Minimize the guide or choose Skip guide and resume through Mentor. Progress and visibility save with the career. Existing version-two careers keep their evidence, notes, unfinished drafts and relationships; Rae picks up from completed research. After the first task and investigation, Rae explicitly hands the decisions back. Opening Sprint also hands off before final choices; if you only browsed the board, return to research and use Mentor to resume. Once planning decisions begin, the guided start stays finished. Mentor and Ask AI remain available. Independent runs, Quick play, Case Studio and replay do not run the tutorial. Everything in the guided start works offline without a model download.

Run `node tests/tutorial.cjs` with Node 22 or later for both cases, actual-action progression, out-of-order research, skip/resume, save migration and mode isolation. `node tests/prologue.cjs` checks the orientation, current-career preservation, free reopening and practice isolation.

## Local AI

Use Enable AI on the opening screen. Load Qwen · 3B downloads about 1.8 GB of model data from Hugging Face the first time, using WebGPU and local storage. Wait for Sofia’s connection test. The model may need to be reactivated after reloading. Browser and computer support vary. If offered, Chrome’s built-in model or a compatible local Ollama chat model are alternatives. Guided mode is available immediately and uses scripted dialogue, rules and templates. It also handles failed or unsupported model responses. Look for the label on each reply.

In Messages, check the badge above the conversation. Click “AI off · Enable” to connect or reconnect a model. “AI on” shows which model is connected. Each generated message identifies its provider. “Guided · scripted” means the rules supplied that reply. When the latest direct reply offers “Enable AI for this reply”, connect the model and choose “Get AI reply · 0 min”. This replaces only the reply. It leaves time, evidence and rapport unchanged.

Personal messages and jokes no longer count as work on an open request. Disrespect can hurt rapport. A sincere apology can repair some of the damage. Social turns use the regular message time. Try a casual question, a follow-up, then a specific work question to see the change in context.

Ask AI can draft tickets, check numbers, write requirements and challenge the plan. Attach only the context the tool should use. Check the result against the original evidence, edit it, then insert a draft or copy it. Keep the last 12 career drafts in this browser. The most recent 4 drafts in a practice case are stored separately. No real message or payment is made. The model can make mistakes, and natural language rules can miss intent. The debrief reflects simulated actions, not a hiring qualification. Team rapport models fictional feedback on workplace behavior.

## Practice outside the main decision

At HQ open Product sense lab before presenting the brief. Test both checkout states, explain the trade-off and review the five practice signals. The optional rehearsal runs on its own clock and cannot unlock company evidence.

Case Studio offers 18 original practice challenges with links to Aced lessons. Draft additional challenges from de-identified text, a text PDF (20 MB, 200 pages maximum), Markdown, captions or exported case JSON. Verify the editable draft. Long inputs use excerpts. The twist is fictional. No private documents are needed.

## Source build

Run python3 build.py from this folder to create the standalone HTML. The browser AI runtime, compute module, PDF parser and PDF worker are compressed in dist/index.html. Model weights are not included. Run all non-network checks with Node.js 22 or later using `node tests/run.cjs`. Pass the built HTML path to also check the standalone game: `node tests/run.cjs /path/to/Launch-City-Level-1-AI.html`. GitHub Actions runs these checks and the source ZIP build. The optional live.cjs, social-live.cjs, model.cjs and work-live.cjs require Ollama serving qwen2.5:3b on localhost. Run LAUNCH_CITY_LIVE=1 node tests/full.cjs to also test model setup and reply replacement through the app handlers. These tests may vary with generated output. Use only a local model. The game never requires a cloud inference API key.

The tests/voice.cjs and tests/voiceout.cjs checks simulate speech events, synthesis and model responses. A live microphone and a supported browser are needed for a hardware check.

The ending engine is in dist/outcomes.js. The AI review uses dist/reviewai.js and the existing local provider, with no API key or cloud inference. dist/debrief.js and dist/rewind.js handle review navigation, voice lines and isolated alternatives. To test the packaged HTML, pass its path as the first argument to tests/full.cjs, tests/endings.cjs and tests/voice.cjs. tests/reviewai.cjs mocks Ollama by default. LAUNCH_CITY_LIVE=1 adds an optional real local model test. tests/harness.cjs supplies the DOM fixtures.

Derived learning exercises and design policy are documented in FUTURE-LEVELS.md. Fonts carry their licenses in dist/assets. Third-party runtime notices appear in dist/index.html.
