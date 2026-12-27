// Fictional practice situations. References point to the underlying PM lessons.
window.TrainingCases = [
  {
    "id": "aced-1",
    "title": "The First Empty House",
    "skill": "PM onboarding",
    "role": "Venue onboarding PM",
    "scene": "On your third day at Afterglow, Sales asks for a faster setup wizard. Last month 66 of 80 new venues finished their profiles, but only 21 sold a ticket in the first week. The CEO wants a launch date by Friday. Your calendar has room for three conversations and one hour with a test account.",
    "question": "Write your reply to Sales. Who gets the three meetings, and what will you try in the test account before Friday?",
    "twist": "Of the 45 venues that finished setup without an early sale, 31 had no show scheduled that week. A venue with a show reports that only the original account owner could publish it. Friday’s meeting starts in ten minutes. What can you commit to?",
    "debrief": "Ask a venue manager to show you the last failed handoff, then repeat it as both the owner and a teammate. Compare the expected first sale with show dates and the team’s actual onboarding goal. Take a decision date to Sales after checking permissions with engineering and ownership with your manager.",
    "sources": [
      {
        "name": "First 30 DAYS as a Product Manager | Users, 1:1s, and Expectations",
        "url": "https://www.youtube.com/watch?v=tKQHFbYKr48"
      }
    ]
  },
  {
    "id": "aced-2",
    "title": "The Loudest Six Studios",
    "skill": "Customer research",
    "role": "Scheduling PM",
    "scene": "A booking app’s customer council votes six to zero for automatic cancellation fees. In the same month, 190 of 800 first appointments never happened. Several stylists tell support that empty chairs are costing them tips. You can interview four people this week and ask the analyst for one report.",
    "question": "Who gets your four interview slots? Write one opening question and specify the report that could change your recommendation.",
    "twist": "All six council members run large studios. The analyst finds 130 of the 190 missed appointments at independent shops. Many clients say they tried to reschedule. The team wants a fee test on Monday. What do you try first?",
    "debrief": "Reconstruct a recent booking with a client and a stylist, including what each saw when plans changed. Compare missed appointments per booking by shop type and date, since 130 cases alone cannot tell you which group has a higher rate. Test a change against completed visits and track unwanted cancellations before expanding it.",
    "sources": [
      {
        "name": "Gathering Product Feedback As A Product Manager",
        "url": "https://www.youtube.com/watch?v=Yk0hEIhhU0I"
      }
    ]
  },
  {
    "id": "aced-3",
    "title": "The Last Ferry Home",
    "skill": "Product judgment",
    "role": "Travel PM",
    "scene": "A ferry operator wants its app to switch travelers to an earlier sailing when seats open. Of 600 people who checked for earlier seats last month, 90 bought a new ticket. A nurse says she refreshes the app after every shift but worries her replacement might arrive late. The operator wants to fill empty seats.",
    "question": "Choose one type of traveler to serve first. Ask the operator a question that would change the design, then describe what appears on the traveler’s screen and why.",
    "twist": "The operator can hold a seat for four minutes. Once the traveler accepts, the old ticket goes straight to the waiting list and cannot be recovered. The nurse often has no signal inside the terminal. Which step do you change or cut?",
    "debrief": "A traveler with an uncertain departure needs to know exactly when the original ticket disappears. One small test is an expiring seat offer that leaves the existing reservation intact until a confirmed exchange, with a clear receipt on reconnect. Track additional boarded passengers alongside stranded travelers and failed exchanges.",
    "sources": [
      {
        "name": "Product Sense Interviews Explained (in 12 Minutes)",
        "url": "https://www.youtube.com/watch?v=S4W8SqnpLos"
      }
    ]
  },
  {
    "id": "aced-4",
    "title": "Where Did Everyone Go?",
    "skill": "Marketplace diagnosis",
    "role": "Tutoring PM",
    "scene": "A tutoring marketplace has seen weekly learners attending a lesson fall steadily from 5,000 to 4,400 over six weeks. Searches are flat, and the share of searchers who open a tutor profile is unchanged. Growth wants to buy more ads before exams. You have one analyst and a morning to decide.",
    "question": "Give the analyst two competing explanations, the comparison that would distinguish them and your call on the ad spend.",
    "twist": "Tutors still publish as many slots. Sessions ending exactly seven minutes in have quadrupled, and those tutors list fewer slots the following week. A new attendance rule automatically closes a room if either side fails a presence check. What do you verify before changing it?",
    "debrief": "Trace both participants from booking through the end of the lesson and their next visit. Match closure reasons against rollout dates, attendance records and reports from both sides to separate false closures from real absences. Try a warning and a way to rejoin in affected rooms, then watch attendance and genuine no-shows.",
    "sources": [
      {
        "name": "Meta Product Manager Interview - Instagram Viewership Drop | Mock Interview",
        "url": "https://www.youtube.com/watch?v=YgIIFAmzNbA"
      }
    ]
  },
  {
    "id": "aced-5",
    "title": "The Printer Says Done",
    "skill": "Funnel diagnosis",
    "role": "Warehouse software PM",
    "scene": "Your warehouse app reports 5,400 parcels ready for dispatch yesterday, down from the usual 6,000 on Tuesdays. Workers tapped Print just as often. A tablet update went out on Monday, and a carrier changed its pickup window that evening. The next truck leaves in 45 minutes.",
    "question": "What does ready for dispatch need to mean? Give the shift lead your first two checks and a decision about today’s outbound load.",
    "twist": "The updated tablets recorded 1,000 print requests but only 400 confirmations. Other devices behaved normally. A supervisor finds labels already attached to some cartons marked pending. She asks whether to print all 600 again. Give her instructions.",
    "debrief": "The 600 missing confirmations match the entire reported drop but cannot establish how many parcels lack labels. Reconcile parcel IDs across requests, printer receipts and physical scans on each version. Have the shift lead separate exceptions, reprint only verified gaps and confirm each parcel enters the manifest once.",
    "sources": [
      {
        "name": "Flipkart Product Manager Mock Interview: Root Cause Analysis (Razorpay PM)",
        "url": "https://www.youtube.com/watch?v=DSV-vuvmIro"
      }
    ]
  },
  {
    "id": "aced-6",
    "title": "A Full Room of Four",
    "skill": "Success metrics",
    "role": "Volunteer platform PM",
    "scene": "A volunteer platform helps food banks staff shifts. A new recommendation system lifted the share of shifts filling every place from 50% to 70% in a month. Organizers can post anything from two kitchen spots to 30 delivery routes. The director wants the new ranking everywhere by next weekend.",
    "question": "What would you put on the director’s dashboard to decide whether to expand? Define the main measure, who it serves and one result that would make you stop.",
    "twist": "Both months had 100 shifts. The system now favors tiny teams. Total volunteer hours worked fell from 1,200 to 900, and three large food banks stopped posting. The director says 20 more shifts filled completely. How do you respond?",
    "debrief": "The director’s count is correct, yet delivered volunteer hours fell by a quarter. Compare staffed hours against requested hours within similar shifts and check how many organizations keep posting. Test the ranking against the previous version within comparable markets, with a minimum level of service for large teams.",
    "sources": [
      {
        "name": "PM Mock Interview (with Director of Product): Measure Success for Facebook Events [Execution]",
        "url": "https://www.youtube.com/watch?v=nhnkv-wvyjA"
      }
    ]
  },
  {
    "id": "aced-7",
    "title": "The Handoff Nobody Read",
    "skill": "North Star metrics",
    "role": "Operations software PM",
    "scene": "A hotel chain bought your shift handoff tool to prevent missed guest requests. Staff create 4,000 notes each week and open the app 18,000 times. Each note has a request ID, an author, a deadline and a completion record. The team needs one weekly number to steer the next quarter.",
    "question": "Name the number and write its definition so two analysts could calculate it independently. Which change in the product could move it?",
    "twist": "Managers enable automatic acknowledgments on every note. Acknowledgments double, but the same guests still call twice about towels. The database records who completed a request and whether it reopened within a day. Revise or defend your measure.",
    "debrief": "One useful measure is distinct requests passed to the next shift, due last week, completed by that shift on time and still closed 24 hours later. Wait for that observation window and compare the count with eligible requests to catch demand swings. Test clearer assignment and reminders, then check whether repeat calls fall.",
    "sources": [
      {
        "name": "How to Set a Great North Star Metric",
        "url": "https://www.youtube.com/watch?v=ZwrRJlhJBrE"
      }
    ]
  },
  {
    "id": "aced-8",
    "title": "Five Days Before Doors",
    "skill": "Prioritization",
    "role": "Retention PM",
    "scene": "Afterglow wants more first-time venues to run a second show. You have five engineering days. Copying a past event takes three days and could help 40 venues. A two-day payout guide could help 18. A sponsor wants a five-day custom backdrop for one venue and offers $8,000. None of the work has started.",
    "question": "Rank the three requests and choose what fits this week. Explain what you are giving up and which assumption matters most.",
    "twist": "The guide needs an extra three engineering days for translation. Twelve of the 18 venues say they will delay a second show until they understand payouts. Only four of the 40 venues have tried to copy an event. Sales needs your final answer today.",
    "debrief": "Recalculate cost across the whole release and separate potential reach from evidence of a blocked second show. One defensible choice is the guide with translation, using repeat bookings to check the result. Give Sales a clear reason for the lost opportunity and a condition for reconsidering the sponsor request.",
    "sources": [
      {
        "name": "Prioritizing Tasks as a Product Manager",
        "url": "https://www.youtube.com/watch?v=AgGmv59meS8"
      }
    ]
  },
  {
    "id": "aced-9",
    "title": "The Promise on Slide Seven",
    "skill": "Resolving conflict",
    "role": "Enterprise PM",
    "scene": "A software company helps factories plan production. Sales put live inventory on a renewal slide for a customer worth $90,000 a year. Engineering estimates eight weeks for live updates. The customer meeting is in two days, and your team has one week free. Sales and engineering have stopped speaking.",
    "question": "Write a private message to each lead before the meeting. What decision do you need from the customer, and who should make the call if your team stays split?",
    "twist": "The plant supervisor only needs a reliable count before the morning production meeting. A nightly export takes four days to build. The account director still insists on live updates because a competitor has them. Give your recommendation and the next review date.",
    "debrief": "Separate the supervisor’s scheduling need from the implementation on the slide. Offer a short trial with a visible update time and count how often stale data changes the production plan. Record the commitment in the shared roadmap and take any unresolved renewal risk to the decision owner before the customer meeting.",
    "sources": [
      {
        "name": "Conflicting Product Requirements: Product Manager Mock Interview (with Affirm PM)",
        "url": "https://www.youtube.com/watch?v=jXWs8D0u6B0"
      }
    ]
  }
];
