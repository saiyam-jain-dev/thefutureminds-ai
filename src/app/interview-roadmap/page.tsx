import Steps from "../roadmap/[slug]/steps";
const stages = [
  [
    "Shortlist a role",
    "Find a role matching your degree and graduation year. Underline the mandatory skills and save its link.",
    "Find an opening",
    "/jobs",
  ],
  [
    "Prepare a resume",
    "Select two projects that match those requirements. Write one specific bullet with evidence for each.",
    "Improve a project bullet",
    "/blog/project-resume",
  ],
  [
    "Aptitude screening",
    "Try a mixed round. For each mistake, note the wrong assumption or calculation. Retake it with new numbers.",
    "Take an aptitude round",
    "/aptitude",
  ],
  [
    "Programming fundamentals",
    "Explain a loop, a function and a hash table using small inputs. Predict outputs before you check them.",
    "Read coding notes",
    "/notes",
  ],
  [
    "Online coding assessment",
    "Set a 35-minute timer. Solve an array problem and a search problem. Check empty input and duplicates.",
    "Run practice tests",
    "/dsa-sheet",
  ],
  [
    "Advanced coding",
    "Choose one graph problem. Justify the representation, queue discipline and space complexity before submitting.",
    "Explore the extended sheet",
    "/dsa-sheet/advanced",
  ],
  [
    "Core CS round",
    "Draw a request travelling through DNS, HTTP, a server and a database. Explain what can fail at each stage.",
    "Review CS questions",
    "/interview-questions",
  ],
  [
    "Project discussion",
    "Prepare a 90-second explanation of a real project. Cover your role, one tradeoff and a failure you fixed.",
    "Review the project guide",
    "/blog/project-resume",
  ],
  [
    "Design round",
    "Design a job alert system. Explain duplicate delivery, partial failures and when to retry.",
    "Read about retries",
    "/blog/retrying-a-request",
  ],
  [
    "Behavioural round",
    "Write one story each about disagreement, a missed deadline and helping a teammate. Explain the action you took and what changed.",
    "Check interview answers",
    "/interview-questions?topic=Behavioural",
  ],
  [
    "Mock and follow-up",
    "Record a mock round with a peer. Pick one weak answer to repeat, then update your application status.",
    "Open my log",
    "/jobs?tab=log",
  ],
];
export default function InterviewRoadmap() {
  return (
    <Steps
      path={{
        slug: "interview",
        name: "Interview preparation",
        desc: "Prepare by round.",
        stages,
      }}
    />
  );
}
