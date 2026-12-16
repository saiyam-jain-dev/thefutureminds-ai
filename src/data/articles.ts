export const posts = [
  {
    slug: "fresher-job-search",
    topic: "Placements",
    name: "Where to find your first developer opening",
    summary:
      "Turn a campus notice or a WhatsApp forward into a shortlist you can act on.",
    sections: [
      [
        "Search for the titles employers use",
        "A company may hire freshers under several titles. Try graduate engineer trainee, associate software engineer, software developer I and university graduate. Add your preferred city. For each title, read one full job description before saving the search.",
      ],
      [
        "Start two lists",
        "If you are a student, ask your placement cell for upcoming drives and the eligibility rules for each one. Separately, shortlist five employers with graduate programmes. Open the Companies tab in our job portal and follow the company links. Graduates can start here and add alumni leads.",
      ],
      [
        "Check the original vacancy",
        "For a WhatsApp forward, look up the job ID on the company’s own careers site. Check the graduation year, degree, location, application window and required skills. Keep preferences separate. A preferred internship is different from a mandatory graduation year.",
      ],
      [
        "Apply before you feel finished",
        "Pick a role where you meet the stated requirements. Use one project to show a matching skill. If the description mentions APIs, link a working endpoint or a README with a sample request and response. Submit through the employer and record the date, job ID and link.",
      ],
      [
        "Review the week",
        "Count matching roles, submitted applications and replies separately. Few suitable roles? Broaden the title or location. Applications but no screens? Ask someone to compare the first half of your resume with one target role. Failed a coding round? Recreate the difficult part while you remember it.",
      ],
    ],
    next: "/jobs",
  },
  {
    slug: "project-resume",
    topic: "Resume",
    name: "Write a project bullet you can defend",
    summary:
      "Show what you built and how you checked it, even before your first internship.",
    sections: [
      [
        "Start with the feature you own",
        "Built a full-stack application says very little. Take a campus event app and focus on the registration flow. Which part did you personally design? What should happen when two students try to reserve the last seat?",
      ],
      [
        "Explain a decision",
        "Here is a sample bullet for someone who actually implemented this behaviour. Implemented seat reservations in PostgreSQL with a conditional update that rejects signups when capacity reaches zero. Reproduced the final-seat race with two simultaneous requests.",
      ],
      [
        "Give the interviewer a way to check",
        "Put the setup command, test command and expected result in the README. Link the test from your project description. Use measured numbers only. If you never timed the old version, describe the bug you fixed instead of inventing a speed improvement.",
      ],
      [
        "Rehearse the follow-up",
        "Explain how you reproduced the issue, why your fix works and what still happens when a student submits twice. If a teammate handled the database, say which part you owned. An honest account of a small feature is easier to discuss than a list of tools.",
      ],
    ],
    next: "/interview-questions",
  },
  {
    slug: "two-sum-map",
    topic: "DSA",
    name: "How a hash map turns two loops into one",
    summary:
      "Find two numbers that add up to a target without comparing every pair.",
    sections: [
      [
        "Start with a small input",
        "Take [4, 7, 2, 9] and a target of 11. A pair of nested loops checks each number against every later number. If no pair works, four values need six comparisons. Ten thousand values can need nearly fifty million.",
      ],
      [
        "Change the question",
        "When the current value is 7, you need a 4. Ask whether you already passed a 4. A map can store each earlier number alongside its index. Look up the missing value before storing the current one. This order keeps you from reusing the same index.",
      ],
      [
        "Return the indices",
        "function pair(nums, target) {\n  const seen = new Map();\n  for (const [i, x] of nums.entries()) {\n    const need = target - x;\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(x, i);\n  }\n  return [];\n}",
      ],
      [
        "Test the awkward cases",
        "Try [5] with target 10. The map is empty on the only lookup. Now try [5, 5]. The second lookup finds index 0. Using has instead of testing whether the returned index is truthy matters here. The tradeoff is up to n stored entries for an expected linear running time.",
      ],
    ],
    next: "/dsa-sheet",
  },
  {
    slug: "first-ml-project",
    topic: "AI",
    name: "Build a spam filter you can explain in an interview",
    summary:
      "Choose a baseline, prevent data leakage and inspect the mistakes your model makes.",
    sections: [
      [
        "Write the failure rule first",
        "Imagine a college notices inbox. Missing a placement invite costs more than reading an ad. Count useful messages incorrectly moved to spam separately. Work with public or synthetic examples and keep private messages out of your repository.",
      ],
      [
        "Split before learning the vocabulary",
        "Group duplicate and near-duplicate messages together. Put each group in one split only. Fit a TF-IDF vectorizer on the training set, then use it to transform validation examples. If you fit it on the entire inbox, the held-out messages influence the word weights.",
      ],
      [
        "Give the model a rival",
        "Start with a rule that flags messages promising a prize. Compare logistic regression against that rule on exactly the same messages. If 95 of 100 messages are useful, a filter that never flags anything gets 95% accuracy. It catches zero spam.",
      ],
      [
        "Defend a choice",
        "Vary the threshold on validation data. Record how many genuine messages each threshold hides and how much spam reaches the inbox. Freeze your choice before the final test. Put one wrong prediction and the change you would try next in the README.",
      ],
    ],
    next: "/roadmap/ai",
  },
  {
    slug: "retrying-a-request",
    topic: "Backend",
    name: "The server timed out. Did the order go through?",
    summary:
      "Trace a failed response and design a retry that avoids duplicate orders.",
    sections: [
      [
        "Separate the write from the reply",
        "A server can commit an order and lose its network connection before the response reaches the browser. The browser sees the same timeout it would see if the request never arrived. Retrying blindly can create another order.",
      ],
      [
        "Identify one intention",
        "Have the browser create a random key when the user starts checkout. Every retry of that same order carries the same key. A new checkout gets a new key even if the basket looks identical.",
      ],
      [
        "Make the database decide",
        "Use a unique constraint on the customer and key together. Record the request fingerprint and order ID in the same transaction as the order. On a repeated key, return the existing order if the fingerprint matches. Reject changed contents. A separate read before an insert leaves a race between simultaneous requests.",
      ],
      [
        "Try breaking the design",
        "Send two matching requests together. Assert that both refer to the same order and the database contains one row. Repeat with a different basket and the same key. Explain why external effects such as sending receipts need their own duplicate protection.",
      ],
    ],
    next: "/interview-questions",
  },
];
