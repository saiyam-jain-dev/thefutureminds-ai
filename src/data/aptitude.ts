export type Question = {
  topic: string;
  level: string;
  question: string;
  answers: string[];
  why: string;
};
export function aptitude(seed: number) {
  const rows: Question[] = [];
  const n = (seed % 11) + 2;
  const add = (
    topic: string,
    level: string,
    question: string,
    answer: number,
    why: string,
  ) => {
    const offset = 1 + ((rows.length + seed) % 4);
    const answers = Array.from({ length: 4 }, (_, i) =>
      String(answer + (i + 1 - offset) * Math.max(1, Math.floor(answer / 7))),
    );
    answers.splice(offset - 1, 1);
    rows.push({
      topic,
      level,
      question,
      answers: [String(answer), ...answers],
      why,
    });
  };
  const amount = n * 500;
  add(
    "Percentages",
    "Basics",
    "A course costs ₹" + amount + ". Find the price after a 20% discount.",
    amount * 0.8,
    "Pay 80% of the price. Multiply by 4 and divide by 5.",
  );
  add(
    "Ratios",
    "Basics",
    "Divide " + n * 7 + " in the ratio 3 to 4. What is the larger part?",
    n * 4,
    "Seven equal shares give " + n + " per share. Take four shares.",
  );
  add(
    "Averages",
    "Basics",
    "Find the average of " + [n, n + 3, n + 6, n + 9, n + 12].join(", ") + ".",
    n + 6,
    "In an equally spaced list the outer pairs have the same mean as the middle number.",
  );
  add(
    "Numbers",
    "Basics",
    "How many integers from 1 through " + (n * 10 + 3) + " are multiples of 5?",
    n * 2,
    "Divide the upper bound by 5 and discard the remainder.",
  );
  add(
    "Interest",
    "Basics",
    "Find the simple interest on ₹" + amount + " at 8% a year for 3 years.",
    (amount * 24) / 100,
    "Multiply the principal by 8 and by 3, then divide by 100. Do not include the principal.",
  );
  add(
    "Speed",
    "Basics",
    "A train covers " +
      n * 60 +
      " km in " +
      n +
      " hours. How many metres does it travel in 3 minutes at that speed?",
    3000,
    "The speed is 60 km/h, or one kilometre per minute. Convert kilometres to metres.",
  );
  add(
    "Logic",
    "Basics",
    "Complete the sequence by adding consecutive even numbers, starting at 2. " +
      [n, n + 2, n + 6, n + 12].join(", ") +
      ", ?",
    n + 20,
    "The differences are 2, 4 and 6. Add 8.",
  );
  add(
    "Profit",
    "Basics",
    "An item costs ₹" +
      amount +
      " and sells for ₹" +
      amount * 1.2 +
      ". Find the profit percentage.",
    20,
    "Divide the gain by the cost, then multiply by 100.",
  );
  add(
    "Work",
    "Intermediate",
    "A can finish a job in " +
      3 * n +
      " days and B in " +
      6 * n +
      " days. How many days if they work together at constant rates?",
    2 * n,
    "In " +
      6 * n +
      " days A does two jobs and B does one. Divide the time by three.",
  );
  add(
    "Speed",
    "Intermediate",
    "A car drives " +
      n * 120 +
      " km each way at 40 and 60 km/h respectively. What is its average speed in km/h?",
    48,
    "Equal distances take unequal times. Use 2 × 40 × 60 / (40 + 60).",
  );
  add(
    "Interest",
    "Intermediate",
    "How much interest does ₹" +
      n * 1000 +
      " earn in two years at 10% compounded annually?",
    210 * n,
    "The balance grows by a factor of 1.21. Subtract the original principal to find the interest.",
  );
  add(
    "Ratios",
    "Intermediate",
    "A mixture of milk and water is 3 to 2. Adding " +
      n +
      " litres of water makes them equal. Find the initial litres of milk.",
    3 * n,
    "The difference of one share equals the added water. Milk accounts for three shares.",
  );
  add(
    "Probability",
    "Intermediate",
    "A bag has " +
      n +
      " red and " +
      3 * n +
      " blue balls. What is the probability of drawing red, as a percentage?",
    25,
    "Divide the red count by the total of four equal shares and multiply by 100.",
  );
  add(
    "Logic",
    "Intermediate",
    "You face north, walk " +
      (n + 6) +
      " m, turn right for 8 m, turn right again and walk " +
      n +
      " m. How far in metres are you from the start?",
    10,
    "The final displacement is 6 north and 8 east. Use the square root of 36 + 64.",
  );
  add(
    "Data",
    "Intermediate",
    "A class has " +
      10 * n +
      " students. " +
      6 * n +
      " know Python, " +
      5 * n +
      " know SQL, and " +
      2 * n +
      " know both. How many know neither?",
    n,
    "Subtract the overlap from the sum of both groups, then subtract the union from the class size.",
  );
  add(
    "Numbers",
    "Intermediate",
    "Two lights blink every " +
      2 * n +
      " and " +
      3 * n +
      " seconds. They blink together now. After how many seconds do they next coincide?",
    6 * n,
    "The least common multiple of 2n and 3n is 6n because 2 and 3 are coprime.",
  );
  add(
    "Counting",
    "Advanced",
    "How many pairs of different students can be chosen from " +
      (n + 4) +
      " if order is irrelevant?",
    ((n + 4) * (n + 3)) / 2,
    "For each first choice there is one fewer second choice. Divide by 2 because each pair was counted twice.",
  );
  add(
    "Percentages",
    "Advanced",
    "A price rises by 20% and then falls by 20%. How many rupees are lost from an initial ₹" +
      amount +
      "?",
    amount / 25,
    "Multiply 1.2 by 0.8. The result is 0.96, so the loss is one twenty-fifth of the original.",
  );
  add(
    "Work",
    "Advanced",
    "Two pipes fill a tank in " +
      2 * n +
      " and " +
      3 * n +
      " hours individually. A drain empties it in " +
      6 * n +
      " hours. With all open, how many minutes to fill it?",
    90 * n,
    "The combined rate is (3 + 2 − 1) divided by " +
      6 * n +
      " tanks per hour. Invert the rate and multiply by 60.",
  );
  add(
    "Profit",
    "Advanced",
    "A shopkeeper wants a 20% profit on ₹" +
      amount +
      " after giving a 20% discount. What marked price is required?",
    amount * 1.5,
    "The marked price times 0.8 must equal 1.2 times the cost. Divide 1.2 by 0.8.",
  );
  add(
    "Counting",
    "Advanced",
    "How many ordered three-person committees with distinct chair, secretary and treasurer can be chosen from " +
      (n + 3) +
      " people?",
    (n + 3) * (n + 2) * (n + 1),
    "Choose each office in order without replacement. Multiply the three decreasing counts.",
  );
  add(
    "Data",
    "Advanced",
    "A group of " +
      n +
      " averages 65 marks. Another group of " +
      3 * n +
      " averages 85. What is the combined average?",
    80,
    "Weight the scores by group size. Compute (65 + 3 × 85) / 4.",
  );
  add(
    "Probability",
    "Advanced",
    "A fair coin is tossed " +
      (n + 1) +
      " times. How many possible sequences contain at least one head?",
    2 ** (n + 1) - 1,
    "There are two choices for every toss. Subtract the one sequence containing only tails.",
  );
  add(
    "Averages",
    "Advanced",
    "The average age of " +
      (n + 3) +
      " people rises by 2 when a person aged 20 is replaced. How old is the new member?",
    20 + 2 * (n + 3),
    "A two-year change in the mean raises the total by twice the number of people. Add that increase to 20.",
  );
  return rows;
}
