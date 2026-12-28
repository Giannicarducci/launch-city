# Product judgment across future levels

## Access and payments

Level 1 is free to play. Level 2 and every later level require paid access through Stripe. Completing Level 1 does not grant paid access. Later levels remain planned and are not currently playable or available to purchase.

Use Stripe-hosted Checkout for a one-time $69 purchase that unlocks Level 2 and all later levels as they are released. There is no subscription or recurring charge. The dollar currency code and tax treatment must be confirmed before configuring the live Stripe price.

Before releasing paid levels, add a hosted backend with player identity and persistent purchase entitlements. Create Checkout Sessions in payment mode on the server using the configured one-time Stripe price. Verify signed Stripe webhooks, check payment status, and grant access idempotently after confirmed payment, including delayed payment success. A checkout return URL or browser save must never grant paid access. Define refund and dispute behavior before launch.

Authorize every paid-level request on the server and protect delivery of paid content. Keep Stripe secret keys on the server. The current downloadable standalone HTML and local browser saves cannot enforce a paywall for content bundled inside them; retain the standalone release as the free Level 1 experience.

Acceptance checks: Level 1 works without payment; unpaid players cannot retrieve Level 2+ content; canceled, failed and pending payments do not unlock it; confirmed purchases survive sign-in on another device; duplicate webhook deliveries do not duplicate entitlements. Test payments in a Stripe sandbox before enabling live checkout.

Implementation reference: [Stripe Checkout fulfillment](https://docs.stripe.com/checkout/fulfillment).

Open each level on a task the player can try. Let coworkers interrupt with decisions that change what happens next. Show the outcome in the workplace, with a deeper skills review available on demand.

Use the same underlying design exercise in different workplaces. Aced’s [Product Sense Interviews Explained](https://www.youtube.com/watch?v=S4W8SqnpLos) informed this sequence. The scenarios, role-play and prototype logic are original. The game also links to the lesson from The Last Ferry Home in Case Studio.

## Reusable decisions

1. Pick the unresolved question whose answer changes the design. Write the two possible actions first.
2. Establish why the company should act now, the customer outcome that matters and a safety limit.
3. Name a specific person with a job to do and a reason to hesitate.
4. Observe the journey, identify distinct failures, then rank them by impact, frequency and ability to help. Label assumptions.
5. Compare independent approaches. Include a small intervention and a longer-term bet. Defend one thing to postpone.
6. Show the decisive moment working. Try an adverse case and a normal case. Explain the operating risk and who can stop the rollout. Allow AI-assisted drafting and require the player to own the final choice.

Use the submitted work to discuss business judgment, empathy, design choices, prototype behavior and communication. Give concrete feedback on the artifacts. A checkbox, prompt count, fluent answer or agreeable personality alone should never stand in for demonstrated judgment.

## Level 1 implementation

In After the tap, the PM works with the ambiguity of a guest staring at a blank checkout screen. The prototype lets the player set a spending boundary, decide when to show a preview, and choose recovery actions. A mistake can be reversible and still have caused harm. The prototype uses separate fixtures, leaving Monday’s diagnosis unspoiled. In The Last Ferry Home, apply the same reasoning to a seat exchange.

## Future exercises to build

| Workplace | Choice to demonstrate | Complication to test | Outcome and guardrail |
|---|---|---|---|
| B2B onboarding | Draft a role assignment or grant access immediately | A contractor changes departments | First successful team action and unintended access |
| Creator marketplace | Preview or publish an AI-generated price change | A promotion was already running | Completed orders and mistaken charges |
| Enterprise support | Offer a refund, seek approval or investigate | Two agents act on the same request | Resolution time and duplicate refunds |

Each exercise should give the player real control over scope and test order, an independent evidence source, a manager who challenges one assumption, and a short handoff another PM could act on. Keep the AI assistant’s selected context separate from grader data. Require explicit player action to send, approve or publish even within a simulation.


## Level 1 continuity

Completed runs store a weekHandoff snapshot in the existing version 2 career save. Read a copy. Preserve the earlier commitment, actual noon message and approval status as separate facts. A spoken date is not approval. The pilot field means a feasible host trial survived the handoff. Duplicate charges and missing events are counts at dispatch. They do not establish that recovery has finished. Use the recorded next check and observed outcome to start the next conversation. A quick session and a replay never become the career record.
