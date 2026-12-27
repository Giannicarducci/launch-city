window.TrainingCases.push(...[
  {
    "id": "aced-10",
    "title": "Hold My Seat",
    "skill": "Experiment design",
    "role": "Afterglow checkout PM",
    "scene": "Afterglow wants to hold a seat for five minutes when someone opens checkout. Buyers say seats disappear while they look for a card. Venues worry that an abandoned cart will trap a ticket until the show sells out. You have 24 comparable shows and one month to test the idea.",
    "question": "Write the test plan for Daniel. Who gets the hold, what stays unchanged and what result would make you ship?",
    "twist": "A trial at one show gave half the buyers a hold. More of those buyers paid, but the venue sold out just as it did last week. Other buyers reported seeing empty seats they could never select. What do you tell the venue?",
    "debrief": "A hold changes what everyone else can buy. Pair similar shows by demand and capacity, then randomly assign one in each pair to the hold and keep the other unchanged. Compare paid seats per available seat, check blocked attempts and buyer frustration, and agree what gain would justify a wider test.",
    "sources": [
      {
        "name": "How To A/B Test a Product",
        "url": "https://www.youtube.com/watch?v=jEpwNaHjD68"
      }
    ]
  },
  {
    "id": "aced-11",
    "title": "The Vanishing Suitcase",
    "skill": "Prototyping",
    "role": "Travel app PM",
    "scene": "At Sol Bay Airport, passengers on flight 82 walk between two baggage belts looking for their bags. Your designer has one afternoon to prototype a phone screen. The airport feed returns a flight, a belt and the time of its last update. It has no record of individual bags.",
    "question": "Describe the first screen and one interaction. Write the exact line a tired passenger should see and specify the example data you need for tomorrow’s test.",
    "twist": "A passenger follows your screen to belt 6. The airline switches to belt 2, and the airport feed goes silent for eight minutes. What do you change in the prototype and how would you test it before connecting to live data?",
    "debrief": "Show the last confirmed belt and when the airport reported it. Try the words “Last reported at belt 6, eight minutes ago. Check the airport display for changes.” Test fresh, stale and unavailable records with passengers and ask them where they would walk.",
    "sources": [
      {
        "name": "Prototyping in Interviews | Theory & Practice",
        "url": "https://www.youtube.com/watch?v=G_Ek-NOpAuQ"
      }
    ]
  },
  {
    "id": "aced-12",
    "title": "Two Vans, One Pickup",
    "skill": "Technical reasoning",
    "role": "Dispatch platform PM",
    "scene": "Maya and Luis dispatch vans from a shared route board. They both open pickup 41. Maya assigns van 3 while Luis assigns van 8. Both screens show a green check and both drivers leave the depot. Operations wants to know how this happened and what engineering should change.",
    "question": "Walk operations through both screens and the server in plain language. Decide when a driver can leave and what the dispatcher who loses the conflict should see.",
    "twist": "The server accepted Maya’s assignment, but her connection dropped before she saw confirmation. She tries again. Luis has meanwhile changed the pickup instructions. Which changes survive, and what should the drivers receive?",
    "debrief": "Have the server confirm one assignment against the current version before dispatching a van. Give a retry the same request ID so it returns the first result without sending a second van. Keep independent note edits, show who assigned the pickup and offer a deliberate reassignment.",
    "sources": [
      {
        "name": "Mock Technical Product Manager Interview (Google PM): How Google Docs Works",
        "url": "https://www.youtube.com/watch?v=3MsWDQJmYOE"
      }
    ]
  },
  {
    "id": "aced-13",
    "title": "The Empty Tuesday Chair",
    "skill": "Product strategy",
    "role": "Local services PM",
    "scene": "A salon marketplace wants more completed appointments this quarter. Saturday is nearly full, while four in ten Tuesday slots sit empty. Most clients come back for the same stylist every six weeks. You can fund one test aimed at first-time searchers or returning clients.",
    "question": "Pick one group and explain why. What small product change would you test, and how would you tell a salon owner whether it worked?",
    "twist": "An early Tuesday promotion fills 60 more appointments. The same salons lose 55 bookings on other days. Stylists say regulars are delaying haircuts until the next offer. Keep the promotion, change it or stop it?",
    "debrief": "The calendar gained only five bookings before accounting for cancellations or discounts. Test a reminder tied to a client’s usual return window against a group that receives no reminder. Compare completed visits per client across full haircut cycles and check what stylists earn.",
    "sources": [
      {
        "name": "Airbnb Product Manager Mock Interview: Increase Airbnb Bookings",
        "url": "https://www.youtube.com/watch?v=OUyjQOj83Uw"
      }
    ]
  },
  {
    "id": "aced-14",
    "title": "The Free Preview Bet",
    "skill": "Subscription growth",
    "role": "Streaming growth PM",
    "scene": "A streaming app wants to double paying households in a year. Every month 20,000 new viewers try it for free, 2,000 pay and 800 of those cancel within 30 days. Some arrive for one live final. Others follow a weekly league. The video team can support one experiment.",
    "question": "Choose a viewer group and a moment in the viewing experience. Pitch a change, name the step it should improve and explain how you’ll connect that step to the annual goal.",
    "twist": "Two equal groups of 5,000 new viewers try different offers. A free live preview brings in 700 paying households, 350 still paying at day 30. The usual offer brings in 500, with 360 still paying. The producer wants the preview everywhere. What’s your call?",
    "debrief": "The preview leads at first payment, but 7% of its original group remains paid at day 30 versus 7.2% for the usual offer. Check uncertainty and split by viewing habits before expanding. Model renewals and losses across the existing subscriber base to see how much one test can contribute.",
    "sources": [
      {
        "name": "2x Grammarly’s Subscribers | PM Mock Interview (ft. Chess.com Growth Officer)",
        "url": "https://www.youtube.com/watch?v=awAk1atAhBo"
      }
    ]
  },
  {
    "id": "aced-15",
    "title": "A Table for Twelve",
    "skill": "Evaluating AI",
    "role": "Restaurant AI PM",
    "scene": "Your AI concierge changes dinner reservations. A new model writes warmer replies and costs less. Its demo moved a party of twelve to a terrace, but the host found both tables reserved. One duplicated large booking can ruin a Friday service. The launch vote is tomorrow.",
    "question": "Design the release check. What examples will you use, what counts as a pass and which errors should block the launch?",
    "twist": "Across 100 requests tested three times each, 98 worked at least once. Only 81 worked all three times. A reviewer loved the wording on four replies that described changes the reservation system never made. How will you report that?",
    "debrief": "Report 81 of 100 requests as consistently successful across the three runs. In a test copy, check that exactly one correct reservation survives and that other tables stay untouched. Block the release on duplicate bookings, add every failure to future tests and ask hosts to check a sample of tone ratings.",
    "sources": [
      {
        "name": "AI Evals Explained (in 11 Minutes)",
        "url": "https://www.youtube.com/watch?v=Ll1kkvVzPHo"
      }
    ]
  },
  {
    "id": "aced-16",
    "title": "The Slide That Sold It",
    "skill": "AI-assisted analysis",
    "role": "Studio software PM",
    "scene": "An AI draft for your board meeting claims that studios inviting a teammate in week one renew twice as often. The CEO wants to require invitations during setup. You have the underlying query, an analyst’s verified renewal report and 20 interview notes. The meeting starts in an hour.",
    "question": "Decide what you’ll ask the AI to do next and which conclusion you’ll personally defend. What would earn that slide a place in the deck?",
    "twist": "The draft counted a studio once per invitation and used last year’s billing table. Correcting both leaves a small difference. Most inviters already had paid team plans. How do you rewrite the recommendation?",
    "debrief": "Give the model an analyst-approved query and ask it to find reasons your proposed requirement could backfire. Check one renewal per eligible studio, compare similar plans and inspect interviews from teams that declined to invite anyone. Present the remaining association as a reason to test optional invitations.",
    "sources": [
      {
        "name": "How I Use AI as a Product Manager",
        "url": "https://www.youtube.com/watch?v=kHe4X7TZGtM"
      }
    ]
  },
  {
    "id": "aced-17",
    "title": "Last Ferry Home",
    "skill": "Estimation",
    "role": "Transit product PM",
    "scene": "An island festival sold 6,000 tickets. Planners expect 80% of ticket holders to attend. At two similar festivals, 15% to 25% of attendees took the last ferry home. Each boat seats 300 and can make one trip. Operations needs a boat count before it will open reservations.",
    "question": "Give operations a range, a recommended number of boats and the assumption you would verify first. Show the arithmetic so the team can update it.",
    "twist": "The promoter’s ferry poll says 50% will use the last departure. Only people who opened the ferry timetable saw the poll. A fifth boat is available until noon. Do you reserve it and what data would change your call?",
    "debrief": "Start with 4,800 attendees. Applying the earlier rates yields 720 to 1,200 passengers, so four boats cover the high end with no seats to spare. Timetable readers may be unusually keen to sail, so compare actual reservations with a broader sample and weigh the cost of spare seats against stranding passengers.",
    "sources": [
      {
        "name": "How To Answer Estimation Questions Like A Product Manager",
        "url": "https://www.youtube.com/watch?v=Xh6uGFgHruA"
      }
    ]
  },
  {
    "id": "aced-18",
    "title": "Nobody Picked Up the Amp",
    "skill": "Marketplace metrics",
    "role": "Music gear marketplace PM",
    "scene": "A neighborhood app helps musicians rent spare gear from one another. Payment and pickup happen in person. After a ranking change, messages rise 30%, yet owners say more conversations end without a rental. The team wants one weekly measure to decide whether to keep the ranking.",
    "question": "Define the metric precisely. How would you check that it captures a successful handoff and that both renters and owners benefit?",
    "twist": "Owners marked 200 listings unavailable this week. A sample of 40 includes 16 rentals through the app, 14 arranged elsewhere and 10 withdrawn for repairs. Three shops get 70% of inquiries. Does the ranking help everyday musicians?",
    "debrief": "Validate a weekly count of completed rentals with matching renter and owner confirmations, then sample missing reports for bias. Only 16 of those 40 removals came from in-app matches. Compare the share of individual owners getting a rental and how often renters find nothing before widening the rollout.",
    "sources": [
      {
        "name": "Facebook Product Manager Metrics Interview: Facebook Marketplace",
        "url": "https://www.youtube.com/watch?v=_FANcClDHa8"
      }
    ]
  }
]);
