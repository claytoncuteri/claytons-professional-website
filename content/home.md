---
# Homepage: claytoncuteri.com
# Every line below is shown on the page. Facts come from the career library; keep them true.
status: live
title: "Clayton Cuteri | AI in real businesses"
description: "Computer engineer and COO. I teach business owners to use AI as leverage, not as the decision-maker."

# Which hero design shows: A (centered text) or B (split, with the approval card)
hero_variant: B

# Headline: pick one of the options by number (1, 2 or 3). Edit the words freely.
headline_pick: 1
headline_options:
  - "I teach business owners to use AI as leverage, not as the decision-maker."
  - "I teach business owners to hand off the busywork to AI, without letting it make the decisions."
  - "I teach business owners to use AI for the work that piles up, while every decision stays theirs."

hero:
  eyebrow: "Clayton Cuteri · Computer engineer · COO"
  sub: "AI drafts the follow-ups, quotes and emails that pile up on your desk. You approve what matters before anything goes out. I run my own businesses this way, and I show owners how."
  owner_button: "I own a business"
  owner_link: "/ai"
  hiring_text: "Hiring or partnering?"
  hiring_link_text: "See my experience"
  hiring_link: "#experience"

# The owner block right under the hero
owner_section:
  title: "For owners: move the first job off your desk"
  text: "Start with one job, like the follow-up nobody remembers to send. AI drafts it in your voice, flags what it isn't sure of, and waits for your OK."
  steps:
    - "Pick one job"
    - "AI drafts it"
    - "You approve"
  button: "Get the free follow-up job card"
  link: "/ai"

# Example card in hero B. Labelled "Example" on the page.
approval_card:
  label: "Example"
  from: "Follow-up drafted for you"
  to: "To: Dana R. (quote sent Nov 18)"
  text: "Hi Dana, checking in on the quote for the roof inspection. Happy to walk through it or adjust the date. Want me to hold Thursday?"
  flag: "Check: is Thursday still open?"
  approve: "Approve"
  edit: "Edit"

# Number strip. Plain text, rendered on the server (no counting animation).
numbers:
  - value: "25"
    label: "people led in engineering and AI"
  - value: "$10M"
    label: "raise I co-led"
  - value: "1"
    label: "startup exit (Dolo, under 12 months)"
  - value: "9+"
    label: "years shipping software"

proof_title: "Proof, not promises"
proof:
  - "COO of Amara, Inc., promoted from VP of Engineering & AI to run company operations"
  - "As VP, led 25 people across 5 teams, 6 of them in AI and machine learning"
  - "Wrote pilot-control software for military drones at General Atomics"
  - "Won Lockheed Martin's Battle Robots competition (2017) with a computer-vision targeting robot"

# Timeline, in Clayton's words. confirmed: false = waiting on proof, never shown in production.
# 2016 lines: Clayton's statement (12-02). Robot photos are his (EXIF stripped); "neural nets" left out until he confirms (files show color + motion tracking).
timeline_title: "Studying AI since 2016"
timeline:
  - year: "2016"
    text: "Took a robot vision course at UCF and got an A."
  - year: "2016-17"
    text: "For my senior design project, my team built a computer-vision targeting robot: it tracked targets by color and motion and aimed on its own. I worked across the whole build: design, the targeting code and running the team. It won Lockheed Martin's Battle Robots competition in 2017."
  - year: "2016"
    text: "Won the MITRE Spark Award for Innovation."
  - year: "2017-21"
    text: "Wrote pilot-control software for military drones at General Atomics, where mistakes aren't allowed."
  - year: "2020-21"
    text: "Co-founded Dolo Distribution: AI product recommendations and stock planning, sold in under 12 months."
  - year: "2021-25"
    text: "Led AI at Amara: moderation that acts on clear cases and sends the rest to a person, recommendations, and language models on AWS, routed between bigger and smaller Claude models to control cost."
  - year: "2025"
    text: "Promoted to COO of Amara, Inc. to run company operations."
  - year: "2026"
    text: "Run my own businesses on an AI chief of staff. Anything public, costly or permanent waits for my yes."

# Photos under the timeline (files in public/battlebot). No photos with other students' faces until they agree.
timeline_photos:
  - src: "/battlebot/winner-plaque.webp"
    alt: "Lockheed Martin plaque: Congratulations, 2017 Battle Robots Winner"
    caption: "Lockheed Martin, 2017 Battle Robots winner"
  - src: "/battlebot/robot.webp"
    alt: "The senior-design robot: a red launcher on a turret, a webcam and range sensor on the front, omni wheels"
    caption: "The robot"
  - src: "/battlebot/tracking-target.webp"
    alt: "The targeting software on a TV, crosshairs locked on a red target, with the robot in front"
    caption: "Our targeting software locking on"
  - src: "/battlebot/vision-camera.webp"
    alt: "Close-up of the robot's webcam and range sensor under the launcher"
    caption: "Its eyes: a webcam and a range sensor"

building_title: "What my AI does this week"
building:
  - title: "Drafts my newsletter"
    text: "An agent writes each issue. I read it and approve it before it is scheduled."
  - title: "Guards my inbox"
    text: "Only one agent can open my email. Every other agent has to ask it, and gets back only what the job needs."
  - title: "Turns one video into five languages"
    text: "Each of my videos becomes Spanish, Arabic, Portuguese, French and Hindi versions, checked before anything posts."
failure:
  title: "And one thing that broke"
  text: "An agent made a small fix to a newsletter that was already scheduled. The fix worked, and it quietly dropped the issue back to draft. Now every change gets a second check of the thing next to it."

linkedin_title: "Latest from LinkedIn"
linkedin_more: "Follow on LinkedIn"

opensource_title: "Open source"
opensource:
  - name: "rag-core"
    text: "A small Python library for retrieval-augmented generation: chunking, embeddings, search with re-ranking, swappable vector stores, full tests. Try the live demo."
    link: "/projects/rag-core"
  - name: "mod-guard"
    text: "Layered AI content moderation: rule filters, a toxicity model and sentiment, combined into approve, flag or reject. FastAPI and a live dashboard. Try the live demo."
    link: "/projects/mod-guard"

experience_title: "Experience"
resume_link_text: "Download resume (PDF)"
resume_href: "/Clayton_Cuteri_Resume.pdf"
experience:
  - company: "Amara, Inc."
    role: "Chief Operating Officer"
    dates: "Sep 2025 - Present"
    points:
      - "Promoted from VP of Engineering & AI to run company operations, reporting to the CEO"
      - "Led the US launch from plan to live in 4 months"
      - "Co-led negotiation of a $10M raise"
  - company: "Amara"
    role: "VP of Engineering & AI"
    dates: "Sep 2021 - Sep 2025"
    points:
      - "Led 25 people across engineering, AI, product, design and DevOps"
      - "AI moderation on AWS Bedrock and Rekognition: acts on clear cases, routes the rest to people; cut manual review 35%"
      - "Recommendation engine: click-through up 18%, time in app up 12% (A/B tested)"
      - "Event-driven AWS services: costs down 37%, responses 36% faster"
    tags: ["Python", "TypeScript", "AWS Bedrock", "RAG", "Terraform"]
  - company: "Dolo Distribution"
    role: "Co-Founder & CTO"
    dates: "Oct 2020 - Aug 2021"
    points:
      - "Built an AI-assisted B2B marketplace for craft beverages, from zero to a successful exit in under 12 months"
      - "Recommendations raised average order value 18%; stock planning cut stockouts 25%"
  - company: "General Atomics"
    role: "Software Engineer"
    dates: "Sep 2017 - Jun 2021"
    points:
      - "Built and maintained the pilot-control application used to fly military drones"
      - "High-reliability software under Department of Defense quality and security standards"
  - company: "The MITRE Corporation"
    role: "Simulation Systems Intern"
    dates: "Jun 2015 - May 2017"
    points:
      - "Simulation and modeling for government research; MITRE Spark Award for Innovation (2016)"

education: "B.S. Computer Engineering, University of Central Florida. Active SECRET clearance. Global Leader of the Year 2024, Asia's Icon Awards."

contact_title: "Let's talk"
contact_text: "Open to executive roles, advisory work and AI partnerships. LinkedIn is the fastest way to reach me."
contact_links:
  - label: "LinkedIn"
    href: "https://www.linkedin.com/in/clayton-cuteri"
  - label: "GitHub"
    href: "https://github.com/claytoncuteri"
  - label: "Email"
    href: "mailto:cuteri.clayton28@gmail.com"
---
