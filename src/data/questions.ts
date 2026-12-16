import notes from "./notes.json";
const core = [
  [
    "DSA",
    "When would you choose a set over an array?",
    "For repeated membership checks or deduplication. Building a hash set takes extra space but gives expected constant-time lookup. An array scan is linear and can be fine for a single check.",
  ],
  [
    "DSA",
    "How do you find a cycle in a linked list?",
    "Move a slow pointer one node and a fast pointer two nodes at a time. If they meet there is a cycle. If the fast pointer reaches the end, the list is acyclic. Extra space stays constant.",
  ],
  [
    "DSA",
    "Why does binary search need sorted input?",
    "A comparison has to rule out an entire half. Sorting gives that guarantee. More generally a monotone condition, such as whether a capacity is sufficient, works too.",
  ],
  [
    "Databases",
    "How does a LEFT JOIN differ from an INNER JOIN?",
    "An inner join keeps matching pairs only. A left join also returns each unmatched left row with nulls for the right columns. To include students without applications, start with students and left join applications.",
  ],
  [
    "Databases",
    "Why can an index slow down writes?",
    "Each insert must update the index as well as the table. A B-tree may need a page split. Index columns you filter or join on frequently, then check the query plan.",
  ],
  [
    "Databases",
    "What makes a transfer atomic?",
    "The debit and credit commit together or both roll back. Use one transaction and roll back if either update fails. Isolation is a separate question about concurrent transfers.",
  ],
  [
    "Web",
    "What is a closure in JavaScript?",
    "A function keeps access to its lexical environment. A counter returned by a factory can update a variable from that factory even after the factory returns. Separate calls create independent counters.",
  ],
  [
    "Web",
    "How would you prevent stale search results?",
    "A slower response for an earlier query can replace the latest results. Cancel pending fetches with AbortController or tag each request and only display the newest response.",
  ],
  [
    "Web",
    "Why does React need stable keys?",
    "Keys tell React which siblings correspond across renders. An array index changes meaning when a list is reordered. Use a stable record ID so a row keeps the correct state.",
  ],
  [
    "Systems",
    "How do processes and threads differ?",
    "Processes have separate virtual address spaces. Threads in one process share its heap but have their own stacks. Sharing makes coordination cheaper and creates a need to guard concurrent writes.",
  ],
  [
    "Systems",
    "What is a deadlock?",
    "Two tasks can each hold a lock and wait for the other lock forever. Requiring every task to acquire locks in a consistent order breaks the circular wait.",
  ],
  [
    "Systems",
    "What is an idempotent request?",
    "Making the same request repeatedly has the same intended server effect as making it once. Setting an address is an example. Appending a new address each time is different.",
  ],
  [
    "AI",
    "How do precision and recall differ?",
    "Precision asks how many positive predictions were correct. Recall asks how many true positives were found among all actual positives. Flagging only obvious spam often increases precision while missing more spam.",
  ],
  [
    "AI",
    "What is data leakage?",
    "Training uses information unavailable at prediction time. A cancellation date in a churn model gives away the target. Split the data before learning preprocessing parameters and review feature timestamps.",
  ],
  [
    "AI",
    "Why use a validation set?",
    "Use validation data to choose hyperparameters and thresholds. Reserve a separate test set to estimate performance after choices are fixed. Tuning on test results can inflate that estimate.",
  ],
  [
    "OOP",
    "When would you prefer composition over inheritance?",
    "A report that needs a formatter can hold a formatter object. That lets you swap PDF and HTML output without a subclass for every report and format pairing.",
  ],
  [
    "OOP",
    "What does encapsulation protect?",
    "An object can enforce invariants by controlling writes. A bank account exposes deposit and withdraw methods that validate amounts instead of letting callers freely assign its balance.",
  ],
  [
    "OOP",
    "How does polymorphism simplify a caller?",
    "The caller uses one interface. A notification service can call send on an email or SMS provider. Each provider implements delivery differently while the caller stays the same.",
  ],
];

const interviews = [
  [
    "Behavioural",
    "Tell me about a project you owned.",
    "Pick one user problem. Describe the part you personally built, a decision you made and a result someone can verify. Separate what you did from the team’s work.",
  ],
  [
    "Behavioural",
    "Tell me about a missed deadline.",
    "Give the original commitment, the first signal it was at risk and when you told the team. Explain what you reduced, what shipped and which estimate you changed next time.",
  ],
  [
    "Behavioural",
    "How did you resolve a disagreement?",
    "Explain both proposals fairly. Name the criterion that mattered and how you tested it. Describe the decision you supported once the team agreed, including a drawback.",
  ],
  [
    "Behavioural",
    "What do you do when you cannot solve a problem?",
    "Use a real incident. Show how you isolated the unknown, reduced it to a small example, checked documentation and asked a focused question. End with what you learned.",
  ],
  [
    "Behavioural",
    "Why do you want this graduate role?",
    "Choose a responsibility in the posting. Connect it to one thing you have built and one skill you want to practise. Ask how a new engineer receives feedback on that work.",
  ],
  [
    "Behavioural",
    "Describe feedback that changed your code.",
    "Bring an actual code review example. Show the original approach, the reviewer's concern and the change. Explain the test that now protects the behaviour.",
  ],
  [
    "Projects",
    "How do you demonstrate an improvement without production users?",
    "Use a reproducible benchmark on representative synthetic data. Report the input size, machine, baseline and variation. Call it a local measurement and avoid suggesting real customer impact.",
  ],
  [
    "Projects",
    "What would you change if usage grew tenfold?",
    "Start with a workload estimate. Identify the likely bottleneck, choose a measurement that could disprove it and propose one reversible improvement before changing the architecture.",
  ],
  [
    "Projects",
    "How did you choose the database for your project?",
    "Describe the queries and consistency rules before naming a technology. Explain one alternative, the reason you rejected it and which change in requirements would make you reconsider.",
  ],
  [
    "Projects",
    "What part of the system do you understand least?",
    "Pick a real boundary you relied on, such as queue delivery. Explain your current assumption, how a failure would appear and the small experiment you would run to check it.",
  ],
  [
    "System design",
    "Design a job alert feed that avoids duplicates.",
    "Use a source and posting ID as a unique key. Save the original publication time, update changed fields and deliver alerts through an idempotent queue. A retry must not reset the publication date.",
  ],
  [
    "System design",
    "How would you handle two people booking one mentor slot?",
    "Put a unique constraint on mentor and time. Confirm the winning transaction and return a conflict to the other requester. Provide fresh alternatives. Handle abandoned provisional holds with expiration.",
  ],
  [
    "System design",
    "How should a feed behave during an upstream outage?",
    "Keep the last successful snapshot and its timestamp. Suppress stale listings from fresh results and preserve archived IDs. Retry in the background with backoff and alert on prolonged failure.",
  ],
  [
    "OOP",
    "When is an interface useful in a small project?",
    "A clock interface lets tests supply a known time and simulate expiry. Introduce it at a boundary where a real second implementation is useful. Avoid an interface for every class without a reason.",
  ],
  [
    "OOP",
    "How can inheritance break a caller’s assumptions?",
    "A subclass that rejects a valid base-class input is not safely substitutable. Write behavioural tests shared by every implementation or narrow the shared interface to guarantees each one can keep.",
  ],
  [
    "OOP",
    "Why use an immutable value object?",
    "An immutable date range can validate that the start precedes the end once at construction. Consumers can share it without worrying that a later mutation will break that invariant.",
  ],
];
export const questions = [
  ...core,
  ...interviews,
  ...notes.map((n) => [
    n.topic,
    n.question,
    n.answers[0] + ". " + n.why + " Example: " + n.example,
  ]),
];
