const site = {
  name: "DancePostureCheck",
  origin: process.env.DPC_SITE_ORIGIN || "https://dance-posture-check.vercel.app",
  tagline: "Check your dance posture. Choose a smarter online class.",
  description:
    "A posture and learning-route guide for adult dance beginners who want clearer self-checks, fewer common mistakes, and better-fit online dance courses.",
  email: "hello@danceposturecheck.com"
};

function offerUrl(envName, fallback) {
  return process.env[envName] || fallback;
}

const offers = [
  {
    id: "beginner-foundations",
    envName: "DPC_OFFER_BEGINNER_FOUNDATIONS_URL",
    name: "Udemy Dance Courses",
    platform: "Udemy",
    productName: "Udemy dance course catalog",
    category: "Zero-to-one basics",
    intent: "New adult learners who need posture, rhythm, and coordination basics.",
    url: offerUrl("DPC_OFFER_BEGINNER_FOUNDATIONS_URL", "https://example.com/affiliate/beginner-dance-foundations"),
    publicUrl: "https://www.udemy.com/topic/dance/",
    affiliateProgramUrl: "https://www.udemy.com/affiliate/",
    affiliateStatus: "Apply through Impact; approved affiliate deep link required before launch.",
    proof: "Official affiliate page says Udemy supports course-specific, sitewide, and custom deep links through Impact.",
    pricingNote: "Marketplace pricing varies by course and promotion.",
    trustNote: "Best near-term fit because the catalog can map to many beginner intents after approval.",
    cta: "Compare Udemy dance courses",
    description:
      "A broad course marketplace candidate for adults who want clean posture, repeatable drills, and low-pressure practice sessions."
  },
  {
    id: "ballet-alignment",
    envName: "DPC_OFFER_BALLET_ALIGNMENT_URL",
    name: "STEEZY Ballet Classes",
    platform: "STEEZY",
    productName: "STEEZY ballet and beginner programs",
    category: "Ballet and posture",
    intent: "Learners working on turnout, lifted posture, and clean lines.",
    url: offerUrl("DPC_OFFER_BALLET_ALIGNMENT_URL", "https://example.com/affiliate/ballet-alignment-basics"),
    publicUrl: "https://www.steezy.co/",
    affiliateProgramUrl: "",
    affiliateStatus: "Product fit confirmed; public affiliate program still needs partnership outreach.",
    proof: "Official site highlights ballet, beginner levels, 1500+ classes, camera mode, speed control, and looping tools.",
    pricingNote: "Subscription/trial terms should be verified at signup before publishing price copy.",
    trustNote: "Strongest topical fit for posture, mirror practice, and structured dance-specific learning.",
    cta: "Review STEEZY ballet fit",
    description:
      "A dance-specific candidate when a learner needs posture vocabulary, repeatable viewing tools, and slow technical breakdowns."
  },
  {
    id: "jazz-coordination",
    envName: "DPC_OFFER_JAZZ_COORDINATION_URL",
    name: "STEEZY Jazz Classes",
    platform: "STEEZY",
    productName: "STEEZY jazz and choreography classes",
    category: "Jazz and musicality",
    intent: "Adults who struggle to connect upper-body shape, footwork, and timing.",
    url: offerUrl("DPC_OFFER_JAZZ_COORDINATION_URL", "https://example.com/affiliate/jazz-coordination-starter"),
    publicUrl: "https://www.steezy.co/",
    affiliateProgramUrl: "",
    affiliateStatus: "Product fit confirmed; public affiliate program still needs partnership outreach.",
    proof: "Official site lists jazz among available styles and emphasizes loop, mirror, and speed-control practice tools.",
    pricingNote: "Subscription/trial terms should be verified at signup before publishing price copy.",
    trustNote: "Best dance-specific candidate for learners who need arm timing, choreography breakdowns, and musicality reps.",
    cta: "Review STEEZY jazz fit",
    description:
      "A rhythm-forward candidate for improving arm placement, direction changes, and musical confidence."
  },
  {
    id: "latin-balance",
    envName: "DPC_OFFER_LATIN_BALANCE_URL",
    name: "STEEZY Salsa Classes",
    platform: "STEEZY",
    productName: "STEEZY salsa and Latin-style classes",
    category: "Latin and balance",
    intent: "Beginners who want better hip action, weight transfer, and balance.",
    url: offerUrl("DPC_OFFER_LATIN_BALANCE_URL", "https://example.com/affiliate/latin-balance-rhythm"),
    publicUrl: "https://www.steezy.co/",
    affiliateProgramUrl: "",
    affiliateStatus: "Product fit confirmed; public affiliate program still needs partnership outreach.",
    proof: "Official site lists salsa among available styles and emphasizes beginner-friendly class levels.",
    pricingNote: "Subscription/trial terms should be verified at signup before publishing price copy.",
    trustNote: "Good product-fit candidate for weight transfer, grounded timing, and repetition with music.",
    cta: "Review STEEZY salsa fit",
    description:
      "Useful for adults learning weight shifts, grounded posture, and rhythm without rushing into complex combinations."
  },
  {
    id: "mobility-posture",
    envName: "DPC_OFFER_MOBILITY_POSTURE_URL",
    name: "Skillshare Movement Classes",
    platform: "Skillshare",
    productName: "Skillshare dance and movement catalog",
    category: "Mobility and flexibility",
    intent: "Learners who feel stiff, collapsed, or limited in range of motion.",
    url: offerUrl("DPC_OFFER_MOBILITY_POSTURE_URL", "https://example.com/affiliate/dance-mobility-posture"),
    publicUrl: "https://www.skillshare.com/en/browse/dance",
    affiliateProgramUrl: "https://www.skillshare.com/en/affiliates",
    affiliateStatus: "Apply through Impact; approved tracking link required before launch.",
    proof: "Official affiliate page says affiliates can share any Skillshare link and earn on new paid memberships.",
    pricingNote: "Membership and trial terms can change; verify before publishing detailed price copy.",
    trustNote: "Good secondary fit for creative learners who want broad movement classes and newsletter-friendly offers.",
    cta: "Compare Skillshare movement classes",
    description:
      "A gentle marketplace candidate for dancers who need warmups, mobility, and posture awareness alongside technique classes."
  },
  {
    id: "rhythm-confidence",
    envName: "DPC_OFFER_RHYTHM_CONFIDENCE_URL",
    name: "Skillshare Dance Classes",
    platform: "Skillshare",
    productName: "Skillshare online dance classes",
    category: "Rhythm and coordination",
    intent: "Adults who can copy steps slowly but lose timing with music.",
    url: offerUrl("DPC_OFFER_RHYTHM_CONFIDENCE_URL", "https://example.com/affiliate/rhythm-confidence-course"),
    publicUrl: "https://www.skillshare.com/en/browse/dance",
    affiliateProgramUrl: "https://www.skillshare.com/en/affiliates",
    affiliateStatus: "Apply through Impact; approved tracking link required before launch.",
    proof: "Official Skillshare dance page lists online dance classes; affiliate page lists real-time tracking and monthly payouts.",
    pricingNote: "Membership and trial terms can change; verify before publishing detailed price copy.",
    trustNote: "Good broad-catalog candidate for low-pressure rhythm practice and creative movement exploration.",
    cta: "Compare Skillshare dance classes",
    description:
      "A broad class-catalog candidate for counting music, staying relaxed, and linking posture with repeatable timing."
  }
];

const seedArticles = [
  {
    slug: "adult-beginner-dance-posture-checklist",
    title: "Adult Beginner Dance Posture Checklist",
    description:
      "A practical posture checklist for adult dance beginners: lifted chest, stacked ribs, neutral pelvis, soft knees, and relaxed shoulders.",
    keyword: "adult beginner dance posture",
    offerId: "beginner-foundations",
    relatedLinks: [
      ["/assessment/", "Take the posture route check"],
      ["/practice-plans/", "Try a short free practice plan"]
    ],
    sections: [
      ["Problem", "Many adult beginners try to memorize steps before they can feel a stable dance posture. The result is common: shoulders creep up, ribs flare, balance feels uncertain, and combinations look smaller than they feel."],
      ["Common causes", "Most posture issues come from everyday sitting habits, rushing through counts, and copying advanced dancers without understanding the base alignment. None of this means you are bad at dance. It means your body needs clearer reference points."],
      ["Self-check", "Stand side-on to a mirror. Stack ears over shoulders, shoulders over ribs, ribs over hips, and hips over the middle of the feet. Bend the knees slightly and breathe without lifting the shoulders. If one part has to brace hard, reset slower."],
      ["Improvement path", "Practice posture before choreography. Use eight slow counts to find the stack, eight counts to shift weight side to side, and eight counts to add arms while keeping the neck relaxed."],
      ["Course match", "Choose a beginner foundations course if you need short lessons, posture vocabulary, and repeatable drills before learning longer routines."]
    ]
  },
  {
    slug: "fix-hunched-shoulders-while-dancing",
    title: "How to Fix Hunched Shoulders While Dancing",
    description:
      "Learn why shoulders hunch during dance practice and how adult beginners can build cleaner upper-body lines without forcing stiffness.",
    keyword: "hunched shoulders dancing",
    offerId: "mobility-posture",
    relatedLinks: [
      ["/articles/core-engagement-for-dance-beginners/", "quiet core support while dancing"],
      ["/practice-plans/#mobility", "Use the mobility primer"]
    ],
    sections: [
      ["Problem", "Hunched shoulders make turns feel tense and arm styling look cramped. Adult learners often notice it on video before they feel it in the body."],
      ["Common causes", "The usual triggers are shallow breathing, overthinking arm positions, tight chest muscles, and trying to look powerful by lifting the shoulders."],
      ["Self-check", "Film ten seconds of basic steps from the front. Pause when your arms move. If the shoulders rise toward the ears or the neck disappears, the arms are doing more work than the back and breath can support."],
      ["Improvement path", "Before each practice round, exhale and let the collarbones widen. Keep the shoulder blades heavy while the hands travel. Train one arm pattern at half speed before adding feet."],
      ["Course match", "A posture mobility course is the best first match when shoulder tension appears across every dance style."]
    ]
  },
  {
    slug: "dance-balance-drills-for-adults",
    title: "Dance Balance Drills for Adults",
    description:
      "Simple dance balance drills for adult beginners who wobble during weight shifts, turns, or one-leg positions.",
    keyword: "dance balance drills adults",
    offerId: "latin-balance",
    relatedLinks: [
      ["/articles/latin-dance-weight-transfer-basics/", "cleaner Latin weight transfer"],
      ["/practice-plans/#balance", "Use the Balance Builder plan"]
    ],
    sections: [
      ["Problem", "Balance problems often show up as tiny hops, locked knees, or a rushed transfer of weight. This makes even simple steps feel unpredictable."],
      ["Common causes", "Adults often keep weight too far back in the heels, grip the toes, or move the upper body before the standing leg is ready."],
      ["Self-check", "Shift from one foot to the other for sixteen counts. You should feel the floor under the ball of the foot, the heel, and the outside edge without clenching the toes."],
      ["Improvement path", "Use slow side steps, forward-back rocks, and single-leg holds near a wall. Add music only when the transfer stays quiet and controlled."],
      ["Course match", "A Latin balance and rhythm class fits learners who need grounded weight transfer and clearer timing."]
    ]
  },
  {
    slug: "core-engagement-for-dance-beginners",
    title: "Core Engagement for Dance Beginners",
    description:
      "A non-intimidating guide to core engagement for adult dance beginners who want better posture, cleaner turns, and less over-bracing.",
    keyword: "core engagement dance beginners",
    offerId: "beginner-foundations",
    relatedLinks: [
      ["/practice-plans/#alignment", "try the Alignment Reset practice plan"],
      ["/assessment/", "Find your course direction"]
    ],
    sections: [
      ["Problem", "Many beginners hear 'use your core' and respond by squeezing everything. That can make dancing look rigid and breathing feel difficult."],
      ["Common causes", "Core engagement gets confusing when it is taught as a single muscle action instead of a coordination skill between breath, ribs, pelvis, and legs."],
      ["Self-check", "Place one hand on the lower ribs and one hand on the front of the pelvis. Step side to side while breathing normally. If the ribs pop forward or the pelvis tucks hard, reduce the range."],
      ["Improvement path", "Think of the core as quiet support. Practice small steps, direction changes, and arm movements while keeping the ribs and pelvis organized but not frozen."],
      ["Course match", "A beginner foundations course is the right fit when you need plain-language drills before complex choreography."]
    ]
  },
  {
    slug: "ballet-posture-for-adult-beginners",
    title: "Ballet Posture for Adult Beginners",
    description:
      "Understand ballet posture basics for adult beginners: lifted alignment, turnout awareness, relaxed neck, and safe practice expectations.",
    keyword: "ballet posture adult beginners",
    offerId: "ballet-alignment",
    relatedLinks: [
      ["/articles/dance-flexibility-vs-mobility/", "mobility versus flexibility for dance"],
      ["/courses/", "Compare posture-focused course candidates"]
    ],
    sections: [
      ["Problem", "Ballet posture can feel formal, but forcing a tall shape often creates tension in the lower back, neck, or knees."],
      ["Common causes", "Beginners may copy turnout from advanced dancers, lift the chin too high, or mistake rigid stillness for alignment."],
      ["Self-check", "Stand in first position with a comfortable turnout. The knees should point the same direction as the toes. If the arches collapse or knees twist inward, make the turnout smaller."],
      ["Improvement path", "Practice posture at the barre or near a counter. Prioritize vertical stacking, gentle turnout, and relaxed breathing before height or flexibility."],
      ["Course match", "A ballet alignment course is the most relevant option when your main goal is cleaner lines and safer technical basics."]
    ]
  },
  {
    slug: "jazz-dance-arm-placement-mistakes",
    title: "Jazz Dance Arm Placement Mistakes",
    description:
      "Fix common jazz dance arm placement mistakes by coordinating shoulders, ribs, hands, and timing in a beginner-friendly way.",
    keyword: "jazz dance arm placement",
    offerId: "jazz-coordination",
    relatedLinks: [
      ["/articles/fix-hunched-shoulders-while-dancing/", "keep shoulders relaxed during arm styling"],
      ["/articles/find-rhythm-when-learning-dance-online/", "build rhythm before adding arms"]
    ],
    sections: [
      ["Problem", "Jazz arms can look late, disconnected, or overly stiff even when the footwork is correct."],
      ["Common causes", "The arms often fail because the dancer starts them after the feet, holds the ribs too rigidly, or copies shapes without knowing the pathway."],
      ["Self-check", "Practice one eight-count phrase using arms only. Then add marking-level feet. If the arms disappear once footwork starts, reduce the footwork until timing returns."],
      ["Improvement path", "Train arm paths as choreography, not decoration. Count where the hand begins, where it passes through, and where it lands."],
      ["Course match", "A jazz coordination course fits learners who need upper-body timing and musicality alongside basic steps."]
    ]
  },
  {
    slug: "latin-dance-weight-transfer-basics",
    title: "Latin Dance Weight Transfer Basics",
    description:
      "A beginner guide to Latin dance weight transfer for adults who want better balance, rhythm, and grounded hip action.",
    keyword: "Latin dance weight transfer basics",
    offerId: "latin-balance",
    relatedLinks: [
      ["/practice-plans/#balance", "Use the Balance Builder plan"],
      ["/articles/dance-balance-drills-for-adults/", "dance balance drills for adults"]
    ],
    sections: [
      ["Problem", "Latin steps feel messy when the weight arrives late or stays split between both feet for too long."],
      ["Common causes", "Adults often step with the foot but leave the body behind. That makes hip action feel artificial and rhythm harder to hear."],
      ["Self-check", "Take a slow forward step and ask: can the back foot lift without a hop? If not, the body has not fully transferred."],
      ["Improvement path", "Use small steps, clear counts, and grounded knees. Let the body travel over the standing foot before adding styling."],
      ["Course match", "A Latin balance and rhythm course is the best match for learners who want grounded basics before social or performance combinations."]
    ]
  },
  {
    slug: "online-dance-course-comparison-for-adults",
    title: "Online Dance Course Comparison for Adults",
    description:
      "How adult beginners can compare online dance courses by skill level, posture guidance, practice structure, and realistic progress expectations.",
    keyword: "online dance course for adults",
    offerId: "beginner-foundations",
    relatedLinks: [
      ["/courses/", "Compare current course candidates"],
      ["/assessment/", "Get a course direction first"]
    ],
    sections: [
      ["Problem", "Online dance courses can look similar from the outside, but they differ a lot in pacing, feedback, posture instruction, and beginner support."],
      ["Common causes", "Adults often pick the flashiest routine instead of the class that matches their current coordination and confidence."],
      ["Self-check", "Before joining, look for lesson previews that show slow breakdowns, common mistakes, and modifications. If every preview is full speed, it may not be beginner-first."],
      ["Improvement path", "Pick one primary course for four weeks. Track posture, balance, and timing rather than collecting many unrelated tutorials."],
      ["Course match", "Start with beginner foundations if you are unsure which style to choose or need a structured practice habit."]
    ]
  },
  {
    slug: "dance-flexibility-vs-mobility",
    title: "Dance Flexibility vs Mobility",
    description:
      "Understand the difference between dance flexibility and mobility so adult learners can improve range without chasing unsafe shapes.",
    keyword: "dance flexibility vs mobility",
    offerId: "mobility-posture",
    relatedLinks: [
      ["/articles/ballet-posture-for-adult-beginners/", "safe ballet posture basics"],
      ["/practice-plans/#mobility", "Use the Mobility Primer"]
    ],
    sections: [
      ["Problem", "Many adult beginners assume they need extreme flexibility before they can dance well. In most beginner classes, usable mobility matters more."],
      ["Common causes", "Social media highlights end-range shapes, while beginner progress depends on controlled range, warmups, and repeatable alignment."],
      ["Self-check", "Try a slow leg lift or arm reach. If the range only appears with momentum or pain, it is not yet usable mobility for dance practice."],
      ["Improvement path", "Use dynamic warmups, gentle strength at end range, and posture drills. Avoid forcing stretches to match someone else's body."],
      ["Course match", "A dance mobility and posture course is the best support when stiffness limits clean alignment or comfortable practice."]
    ]
  },
  {
    slug: "find-rhythm-when-learning-dance-online",
    title: "How to Find Rhythm When Learning Dance Online",
    description:
      "Practical rhythm tips for adult dance learners practicing online: counting music, marking steps, reducing tension, and building confidence.",
    keyword: "find rhythm learning dance online",
    offerId: "rhythm-confidence",
    relatedLinks: [
      ["/articles/online-dance-course-comparison-for-adults/", "choose an online dance course that teaches rhythm slowly"],
      ["/practice-plans/#rhythm", "Use the Rhythm Confidence plan"]
    ],
    sections: [
      ["Problem", "Some learners can copy steps in silence but lose the phrase once music starts. This is a rhythm skill, not a character flaw."],
      ["Common causes", "The brain may be spending all its attention on posture, feet, and arms, leaving no space to hear the beat."],
      ["Self-check", "Clap the beat while watching the lesson without moving your feet. Then mark only the weight shifts. Add arms last."],
      ["Improvement path", "Separate rhythm from choreography. Count out loud, practice smaller, and repeat the same short phrase until the beat feels predictable."],
      ["Course match", "A rhythm confidence course is the best fit when timing is the main barrier to enjoying online dance classes."]
    ]
  }
];

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const postureProblemTemplates = [
  {
    problem: "posture checklist",
    offerId: "beginner-foundations",
    focus: "alignment basics",
    symptom: "the body shape changes as soon as the steps begin",
    cause: "the learner is trying to remember choreography before the standing position feels repeatable",
    check: "mark the first eight counts slowly and pause after each weight change to see whether ribs, pelvis, and shoulders still stack.",
    path: "repeat the same phrase at half speed, then add only one styling detail after the posture stays calm.",
    related: ["/assessment/", "Take the posture route check"]
  },
  {
    problem: "balance drills",
    offerId: "latin-balance",
    focus: "weight transfer",
    symptom: "small hops, toe gripping, or late weight shifts appear during easy steps",
    cause: "the upper body starts moving before the standing leg accepts weight",
    check: "shift side to side for sixteen counts and notice whether the free foot can lift without a hop.",
    path: "practice slow rocks, side steps, and two-count balances before returning to the full combination.",
    related: ["/practice-plans/#balance", "Use the Balance Builder plan"]
  },
  {
    problem: "shoulder tension fix",
    offerId: "mobility-posture",
    focus: "relaxed upper body",
    symptom: "the neck shortens or the shoulders rise whenever arms are added",
    cause: "the arms are being held by the neck instead of supported by breath, back, and timing",
    check: "film ten seconds with arms only, then ten seconds with feet and arms together.",
    path: "exhale before the arm pathway, keep collarbones wide, and use smaller arms until the shoulders stay quiet.",
    related: ["/practice-plans/#mobility", "Use the Mobility Primer"]
  },
  {
    problem: "rhythm practice",
    offerId: "rhythm-confidence",
    focus: "timing with music",
    symptom: "the steps work in silence but fall apart when the song starts",
    cause: "too many details are competing for attention before the beat is predictable",
    check: "clap the beat through one chorus, then mark only the weight changes while counting out loud.",
    path: "use one eight-count phrase for three rounds: feet only, feet with posture, then feet with arms.",
    related: ["/practice-plans/#rhythm", "Use the Rhythm Confidence plan"]
  }
];

const danceStyles = [
  {
    style: "ballet",
    audience: "adult beginners",
    offerId: "ballet-alignment",
    context: "barre or counter practice",
    caution: "avoid forcing turnout or copying advanced range"
  },
  {
    style: "jazz dance",
    audience: "adult beginners",
    offerId: "jazz-coordination",
    context: "short combinations and arm pathways",
    caution: "train arm timing separately before full-out choreography"
  },
  {
    style: "salsa",
    audience: "adult beginners",
    offerId: "latin-balance",
    context: "basic steps, rocks, and partner-ready weight shifts",
    caution: "keep steps small until the body fully arrives over the foot"
  },
  {
    style: "hip hop",
    audience: "adult beginners",
    offerId: "rhythm-confidence",
    context: "groove practice and relaxed musical timing",
    caution: "reduce power before adding speed"
  },
  {
    style: "contemporary dance",
    audience: "adult beginners",
    offerId: "mobility-posture",
    context: "floor-to-standing transitions and reaching pathways",
    caution: "use controlled range instead of forcing flexibility"
  },
  {
    style: "tap dance",
    audience: "adult beginners",
    offerId: "rhythm-confidence",
    context: "weight changes, sounds, and counted footwork",
    caution: "separate sound clarity from speed"
  },
  {
    style: "ballroom dance",
    audience: "adult beginners",
    offerId: "latin-balance",
    context: "frame, posture, and travel direction",
    caution: "build a calm frame before increasing stride length"
  },
  {
    style: "online dance class",
    audience: "adults learning at home",
    offerId: "beginner-foundations",
    context: "video lessons, mirror checks, and repeatable practice loops",
    caution: "choose one lesson path instead of hopping between tutorials"
  }
];

function styleOfferId(style, template) {
  if (template.offerId === "beginner-foundations" && style.offerId !== "beginner-foundations") return style.offerId;
  return template.offerId;
}

function generateLongTailArticles() {
  const generated = [];
  for (const style of danceStyles) {
    for (const template of postureProblemTemplates) {
      const title = `${style.style.replace(/\b\w/g, (char) => char.toUpperCase())} ${template.problem.replace(/\b\w/g, (char) => char.toUpperCase())} for ${style.audience.replace(/^adult/, "Adult")}`;
      const slug = slugify(`${style.style}-${template.problem}-${style.audience}`);
      const offerId = styleOfferId(style, template);
      generated.push({
        slug,
        title,
        description: `A practical ${style.style} ${template.problem} for ${style.audience} who need ${template.focus}, clearer self-checks, and a realistic online practice path.`,
        keyword: `${style.style} ${template.problem} ${style.audience}`,
        offerId,
        relatedLinks: [
          template.related,
          ["/courses/", "Compare course candidates by practice problem"]
        ],
        sections: [
          ["Problem", `In ${style.style}, ${style.audience} often notice that ${template.symptom}. This is usually a practice-design issue, not proof that the learner lacks rhythm or ability.`],
          ["Common causes", `The common pattern is that ${template.cause}. For ${style.style}, this shows up most during ${style.context}.`],
          ["Self-check", `Use this quick check before the next class: ${template.check} Keep the test small enough that you can repeat it without fatigue.`],
          ["Improvement path", `The next practice step is simple: ${template.path} For this style, also remember to ${style.caution}.`],
          ["Course match", `Choose a course path that teaches ${template.focus} slowly and gives repeatable drills before long routines. This page maps to the current ${offerId} candidate until real Search Console and conversion data say otherwise.`]
        ]
      });
    }
  }
  return generated;
}

const articles = [...seedArticles, ...generateLongTailArticles()];

const assessmentQuestions = [
  {
    id: "goal",
    label: "Primary goal",
    options: [
      ["foundation", "I need beginner structure"],
      ["alignment", "I want cleaner posture and lines"],
      ["rhythm", "I lose timing with music"],
      ["mobility", "I feel stiff or tense"]
    ]
  },
  {
    id: "issue",
    label: "Most visible issue",
    options: [
      ["foundation", "I feel unsure where my weight should be"],
      ["alignment", "My shoulders, ribs, or pelvis look off"],
      ["rhythm", "My steps fall behind the count"],
      ["mobility", "My range feels limited"]
    ]
  },
  {
    id: "style",
    label: "Style interest",
    options: [
      ["foundation", "Not sure yet"],
      ["alignment", "Ballet or posture-focused dance"],
      ["rhythm", "Jazz or rhythm-based classes"],
      ["mobility", "Mobility support before choreography"]
    ]
  }
];

const practicePlans = [
  {
    id: "alignment",
    name: "Alignment Reset",
    focus: "Shoulders, ribs, and pelvis",
    minutes: 12,
    offerId: "ballet-alignment",
    steps: [
      "Film a 10-second front-facing posture check.",
      "Practice rib-over-pelvis breathing for 4 slow counts.",
      "Mark one arm pathway while keeping the neck relaxed.",
      "Repeat the same phrase with music at half energy."
    ]
  },
  {
    id: "balance",
    name: "Balance Builder",
    focus: "Weight transfer and quiet feet",
    minutes: 10,
    offerId: "latin-balance",
    steps: [
      "Shift side to side for 16 counts without lifting the shoulders.",
      "Pause on each standing leg for 2 counts.",
      "Add a small forward-back rock.",
      "Film the drill and check whether the body arrives over the foot."
    ]
  },
  {
    id: "rhythm",
    name: "Rhythm Confidence",
    focus: "Counts, timing, and smaller marking",
    minutes: 9,
    offerId: "rhythm-confidence",
    steps: [
      "Clap the beat for one chorus before moving.",
      "Mark only weight changes while counting out loud.",
      "Add arms after the feet stay on time.",
      "Repeat one eight-count phrase three times instead of browsing new tutorials."
    ]
  },
  {
    id: "mobility",
    name: "Mobility Primer",
    focus: "Usable range without forcing shapes",
    minutes: 11,
    offerId: "mobility-posture",
    steps: [
      "Warm up ankles, hips, ribs, and shoulders with small circles.",
      "Test one slow reach without momentum.",
      "Practice the same reach with a soft knee bend.",
      "Stop before pain and choose a smaller range you can control."
    ]
  }
];

const comparisonRows = [
  ["Personalized route", "Matched by posture issue", "Usually style-first", "Often depends on teacher"],
  ["Beginner pacing", "Short self-checks first", "Varies by course", "Can be excellent but scheduled"],
  ["Cost clarity", "Free guides + disclosed affiliate links", "$20-$300+ per course", "$60-$150+ per session"],
  ["Progress signal", "Repeatable video/self-check prompts", "Completion percentage", "Teacher feedback"]
];

const faqs = [
  {
    question: "Is DancePostureCheck a medical or physical therapy tool?",
    answer:
      "No. DancePostureCheck provides educational posture and practice guidance for adult dance learners. It does not diagnose, treat, or replace advice from a qualified professional."
  },
  {
    question: "How does the site make money?",
    answer:
      "The site may earn affiliate commissions when visitors click course links and buy from partner platforms. The recommendation pages disclose this clearly."
  },
  {
    question: "Why start with a self-check instead of a full AI video analysis?",
    answer:
      "A lightweight self-check validates the business loop faster: search traffic arrives, learners identify a problem, and the site recommends a relevant course path before building expensive analysis features."
  },
  {
    question: "What should an adult beginner do first?",
    answer:
      "Pick one posture issue, practice a short plan for a week, and use one structured course instead of jumping between unrelated tutorials."
  }
];

const loopStages = [
  ["Acquire", "SEO pages target adult beginner searches such as posture, balance, rhythm, and course comparison."],
  ["Activate", "The dance posture page and assessment turn a vague pain point into a named learning focus."],
  ["Convert", "Course cards and article CTAs route visitors through tracked affiliate redirects."],
  ["Retain", "Practice plans and newsletter capture create a reason to return before the next course decision."],
  ["Learn", "Local click events and affiliate platform reports show which topic, page, and CTA produce revenue."]
];

const caseStudyRules = [
  ["Free-first utility", "OpenExamPrep uses free guides, practice questions, flashcards, and AI help to earn trust before monetization. DancePostureCheck mirrors this with articles, self-checks, and practice plans before course CTAs."],
  ["Narrow loop before scale", "The operating target is not more AI features. It is one small end-to-end loop from search intent to tracked click to attributed commission."],
  ["Outcome data beats activity", "Weekly decisions should come from outbound clicks, partner conversions, commission, and product-waitlist demand, not from content volume alone."],
  ["Human boundary", "AI can draft, publish, track, and report. The user must still approve identity, payout, tax, partner commitments, paid tools, medical claims, and payment collection."]
];

const launchChecklist = [
  ["Affiliate links", "Replace every example.com fallback with approved partner links through Netlify environment variables."],
  ["Forms", "Confirm the newsletter form appears in Netlify Forms and configure email or Slack notifications."],
  ["Product waitlist", "Confirm the product-waitlist form captures Dance Posture Reset Kit demand without collecting payment."],
  ["Email follow-up", "Use docs/newsletter-revenue-sequence.md for the first opt-in sequence before buying an email tool."],
  ["Events", "Open Netlify function logs and verify page_view, assessment_result, affiliate_click, and affiliate_outbound records."],
  ["Search", "Submit sitemap.xml to Google Search Console after the production deploy is live."],
  ["Partner reporting", "Confirm each partner platform preserves utm_campaign and utm_content in conversion reports."],
  ["Weekly review", "Reconcile outbound clicks, newsletter leads, and partner conversions every week."]
];

const reconciliationColumns = [
  "week_start",
  "landing_page",
  "event_source",
  "cta_placement",
  "offer_id",
  "outbound_clicks",
  "newsletter_signups",
  "partner_conversions",
  "commission_amount",
  "notes"
];

module.exports = {
  site,
  offers,
  articles,
  assessmentQuestions,
  practicePlans,
  comparisonRows,
  faqs,
  loopStages,
  caseStudyRules,
  launchChecklist,
  reconciliationColumns
};
