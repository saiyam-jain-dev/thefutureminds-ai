const foundations = [
  {
    slug: "ai",
    name: "AI engineering",
    desc: "From Python basics to a working text classifier.",
    stages: [
      [
        "Python and data",
        "Load a CSV with missing entries. Write a function that reports the number of blanks per column.",
        "Python tutorial",
        "https://docs.python.org/3/tutorial/",
      ],
      [
        "Explore a dataset",
        "Use pandas to compare message lengths across labels. Draw a histogram and describe one pattern.",
        "Pandas guide",
        "https://pandas.pydata.org/docs/getting_started/index.html",
      ],
      [
        "Train and evaluate",
        "Separate training and test data. Compare a classifier with a simple rule and explain two wrong predictions.",
        "Spam filter walkthrough",
        "/blog/first-ml-project",
      ],
      [
        "Serve predictions",
        "Build a prediction endpoint that accepts text. Return a label and test empty input.",
        "FastAPI tutorial",
        "https://fastapi.tiangolo.com/tutorial/",
      ],
    ],
  },
  {
    slug: "frontend",
    name: "Frontend development",
    desc: "Build an accessible, responsive web application.",
    stages: [
      [
        "HTML foundations",
        "Create a semantic job listing with a heading, a description and a labelled search field.",
        "HTML reference",
        "https://developer.mozilla.org/en-US/docs/Web/HTML",
      ],
      [
        "Responsive CSS",
        "Turn a row of jobs into a single column on phones. Check focus states with the keyboard.",
        "CSS layout",
        "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout",
      ],
      [
        "JavaScript events",
        "Filter the visible jobs as someone types. Handle searches with no results.",
        "JavaScript guide",
        "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
      ],
      [
        "React state",
        "Split the page into a list and filters. Keep the search query in one place and derive matching rows.",
        "Thinking in React",
        "https://react.dev/learn/thinking-in-react",
      ],
    ],
  },
  {
    slug: "backend",
    name: "Backend development",
    desc: "Design an API that stores data and handles retries.",
    stages: [
      [
        "HTTP requests",
        "Build a server with a GET route for reading notes and a POST route for adding one.",
        "Node HTTP",
        "https://nodejs.org/api/http.html",
      ],
      [
        "Relational data",
        "Create users and notes tables. Use a foreign key and return each user with a count of their notes.",
        "SQL tutorial",
        "https://www.postgresql.org/docs/current/tutorial.html",
      ],
      [
        "Reliable writes",
        "Send the same create request twice and make the second return the original record.",
        "Retry walkthrough",
        "/blog/retrying-a-request",
      ],
      [
        "Automated tests",
        "Test an empty body, a missing note and two simultaneous writes. Include expected status codes.",
        "Node test runner",
        "https://nodejs.org/api/test.html",
      ],
    ],
  },
  {
    slug: "dsa",
    name: "DSA for placements",
    desc: "Learn patterns you can recognise under interview pressure.",
    stages: [
      [
        "Arrays and strings",
        "Solve two easy tasks. Trace each variable on a three-element input before running code.",
        "Open the sheet",
        "/dsa-sheet",
      ],
      [
        "Maps and sets",
        "Find a pair by storing the indices you have already visited. Test repeated numbers.",
        "Hash map guide",
        "/blog/two-sum-map",
      ],
      [
        "Search and stacks",
        "Explain why binary search can discard half its input. Then use a stack to match brackets.",
        "Practise in JavaScript",
        "/dsa-sheet",
      ],
      [
        "Explain a solution",
        "Choose an unseen problem. State the invariant, time bound and one edge case before coding.",
        "Interview practice",
        "/interview-questions",
      ],
    ],
  },
  {
    slug: "data",
    name: "Data analytics",
    desc: "Turn raw records into a report someone can act on.",
    stages: [
      [
        "Clean the input",
        "Import a CSV of orders. Count duplicate IDs and decide which fields can be missing.",
        "Pandas tutorials",
        "https://pandas.pydata.org/docs/getting_started/intro_tutorials/",
      ],
      [
        "SQL aggregation",
        "Calculate monthly sales by category. Check that the totals match the cleaned source.",
        "SQL aggregation",
        "https://www.postgresql.org/docs/current/tutorial-agg.html",
      ],
      [
        "Visual comparison",
        "Plot sales over time and label the units. Explain why a single monthly total can hide outliers.",
        "Plotting examples",
        "https://matplotlib.org/stable/gallery/index.html",
      ],
      [
        "Make a recommendation",
        "Write a one-page report with the main result, one limitation and a suggested next experiment.",
        "Streamlit guide",
        "https://docs.streamlit.io/get-started",
      ],
    ],
  },
  {
    slug: "fullstack",
    name: "Full-stack development",
    desc: "Connect a React interface to a database and ship it.",
    stages: [
      [
        "Design the interface",
        "Sketch a study tracker. Build a task form with empty and completed states.",
        "React basics",
        "https://react.dev/learn",
      ],
      [
        "Routes and data",
        "Add a dynamic page for each study plan. Return a helpful 404 for an unknown ID.",
        "Next.js course",
        "https://nextjs.org/learn",
      ],
      [
        "Persist progress",
        "Write a migration for tasks with user IDs. Check the owner before allowing edits.",
        "PostgreSQL guide",
        "https://www.postgresql.org/docs/current/tutorial.html",
      ],
      [
        "Ship the tracker",
        "Deploy a preview and check that saving survives a refresh. Test the mobile layout.",
        "Deployment guide",
        "https://nextjs.org/docs/app/getting-started/deploying",
      ],
    ],
  },
];
const extensions: Record<string, string[][]> = {
  ai: [
    [
      "Track experiments",
      "Run a baseline and two feature variants on identical splits. Log their configuration, F1 score and training time.",
      "Model evaluation",
      "https://scikit-learn.org/stable/modules/model_evaluation.html",
    ],
    [
      "Retrieval quality",
      "Create 20 question and document pairs. Measure top-five recall and inspect queries that miss every relevant passage.",
      "AI notes",
      "/notes",
    ],
    [
      "Model monitoring",
      "Simulate a new data source. Plot weekly input distributions and choose an alert that catches a shift without paging for every outlier.",
      "Monitoring notes",
      "/notes",
    ],
    [
      "Capstone · support triage",
      "Deploy a classifier that routes support tickets and defers uncertain cases to a human. Include a reproducible test set and three error analyses.",
      "Interview prompts",
      "/interview-questions?topic=AI",
    ],
  ],
  frontend: [
    [
      "Keyboard interaction",
      "Build a modal that restores focus, closes on Escape and keeps keyboard focus inside while open. Test using only Tab and Shift+Tab.",
      "Dialog pattern",
      "https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/",
    ],
    [
      "Data fetching",
      "Simulate two requests arriving in reverse order. Keep stale data out of the results and handle timeout, empty and retry states.",
      "Fetch guide",
      "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch",
    ],
    [
      "Browser performance",
      "Record a scroll trace on a long list. Identify the slowest task, reduce rendered rows and compare interaction times on the same device.",
      "Performance tools",
      "https://developer.chrome.com/docs/devtools/performance/",
    ],
    [
      "Capstone · job browser",
      "Ship a filterable job browser with linkable search state, responsive details and keyboard navigation. Cover search, empty results and returning from a detail page.",
      "Browser testing",
      "https://playwright.dev/docs/intro",
    ],
  ],
  backend: [
    [
      "Query plans",
      "Generate 10,000 notes, filter by owner and date, then compare query plans before and after a composite index.",
      "Explain plans",
      "https://www.postgresql.org/docs/current/using-explain.html",
    ],
    [
      "Concurrency",
      "Write a test for two workers reserving the last item at once. Fix the race with a transaction or conditional write.",
      "Transaction isolation",
      "https://www.postgresql.org/docs/current/transaction-iso.html",
    ],
    [
      "Background jobs",
      "Build a queue consumer that survives a crash between committing an event and acknowledging it. Show what happens on redelivery.",
      "Delivery notes",
      "/notes",
    ],
    [
      "Capstone · alerts API",
      "Implement saved searches and idempotent alerts. Include an API contract, retry rules and load-test results for the busiest endpoint.",
      "Design questions",
      "/interview-questions?topic=System%20design",
    ],
  ],
  dsa: [
    [
      "Trees and heaps",
      "Implement level-order traversal and keep the largest k values in a min-heap. Compare complexity with sorting everything.",
      "Extended sheet",
      "/dsa-sheet/advanced",
    ],
    [
      "Graph algorithms",
      "Solve a shortest path problem on an unweighted graph, then change the weights. Explain why BFS can stop giving the right answer.",
      "Graph practice",
      "/dsa-sheet/advanced",
    ],
    [
      "Dynamic programming",
      "Write a recurrence for minimum coins, test an unreachable amount, then implement a bottom-up table.",
      "Minimum coins",
      "/dsa-sheet/coins",
    ],
    [
      "Range queries",
      "Build a segment tree for range minima. Compare 100 random updates and queries against a simple array scan.",
      "Advanced problems",
      "/dsa-sheet/advanced",
    ],
  ],
  data: [
    [
      "Window functions",
      "Rank products within regions. Test ties and compare DENSE_RANK with ROW_NUMBER on equal values.",
      "Database notes",
      "/notes",
    ],
    [
      "Data quality",
      "Define uniqueness, range and missing-value checks. Inject a duplicate order and prove the report flags it.",
      "Data validation",
      "https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.duplicated.html",
    ],
    [
      "Experiment design",
      "Specify the metric and sampling unit for a checkout experiment. Compute confidence intervals and document possible sources of bias.",
      "Statistical functions",
      "https://docs.scipy.org/doc/scipy/reference/stats.html",
    ],
    [
      "Capstone · cohort report",
      "Create a retention table by signup month. Reconcile totals with raw events and present one decision plus one uncertainty.",
      "Dashboard guide",
      "https://docs.streamlit.io/",
    ],
  ],
  fullstack: [
    [
      "Permissions",
      "Enforce record ownership on the server. Test two independent sessions and verify that each sees only its own tasks.",
      "Authentication guidance",
      "https://nextjs.org/docs/app/guides/authentication",
    ],
    [
      "Optimistic edits",
      "Make task completion appear instantly. Roll back a rejected update and verify the UI against the server after a refresh.",
      "React guide",
      "https://react.dev/reference/react/useOptimistic",
    ],
    [
      "Integration tests",
      "Exercise signup, adding a task and signing out in one browser test. Run it at phone and laptop widths.",
      "Playwright",
      "https://playwright.dev/docs/intro",
    ],
    [
      "Capstone · study groups",
      "Deploy a group study planner with invitations, permissions and a progress report. Document data migrations, monitoring and rollback.",
      "Deployment guide",
      "https://nextjs.org/docs/app/getting-started/deploying",
    ],
  ],
};
export const paths = foundations.map((p) => ({
  ...p,
  stages: [...p.stages, ...extensions[p.slug]],
}));
