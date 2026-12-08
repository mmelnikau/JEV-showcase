import { TypeSafeClient, noul, choice, score } from "@typesafe-ai/sdk";

// Illustrative examples. Check signatures and response fields against
// your installed SDK version. The sample interfaces are not SDK declarations.

/*============================================================
  1. NOUL — Binary Decision
============================================================*/

// Define a Yes/No question before sending the request.
const binaryQuestion = noul("Would this user buy this album?");

interface NoulAnswer {
  type: "noul";
  noul: number; // Probability of Yes, from 0 to 1.
}

const binaryExample: NoulAnswer = {
  type: "noul",
  noul: 0.87,
};

/*============================================================
  2. CHOICE — Classification
============================================================*/

// Define the allowed categories in advance.
const classificationQuestion = choice("Which music genre does this user prefer?", {
  rock: "Rock music",
  jazz: "Jazz music",
  pop: "Pop music",
});

type Genre = "rock" | "jazz" | "pop";

interface ChoiceAnswer {
  type: "choice";
  choice: Genre;
  confidence: number;
  probabilities: Record<Genre, number>;
}

const classificationExample: ChoiceAnswer = {
  type: "choice",
  choice: "rock",
  confidence: 0.85,
  probabilities: { rock: 0.90, jazz: 0.07, pop: 0.03 },
};

/*============================================================
  3. SCORE — Scoring
============================================================*/

// Define the scale before sending the request.
const scoringQuestion = score("How relevant is this album to the user?", [
  "Not relevant",
  "Slightly relevant",
  "Moderately relevant",
  "Very relevant",
  "Extremely relevant",
]);

interface ScoreAnswer {
  type: "score";
  score: number;
  confidence: number;
  legend: Record<number, string>;
  probabilities: Record<number, number>;
}

const scoringExample: ScoreAnswer = {
  type: "score",
  score: 3.45,
  confidence: 0.82,
  legend: {
    0: "Not relevant",
    1: "Slightly relevant",
    2: "Moderately relevant",
    3: "Very relevant",
    4: "Extremely relevant",
  },
  probabilities: { 0: 0.01, 1: 0.02, 2: 0.03, 3: 0.39, 4: 0.55 },
};

/*============================================================
  4. COMBINED REQUEST — TypeScript Type Inference
============================================================*/

// The SDK may infer response types directly from the questions.
// Hover over each property in your IDE to inspect the actual inferred type.
// Calling this function requires a configured API key and may incur charges.
export async function runDemo(profile: {
  name: string;
  age: number;
  gender: string;
  bio: string;
  likes: string[];
}) {
  const client = new TypeSafeClient();
  const { answers } = await client.systemOne({
    state: profile,
    questions: {
      willBuy: binaryQuestion,
      genre: classificationQuestion,
      interest: scoringQuestion,
    },
  });

  const willBuy = answers.willBuy.noul; // Expected: number
  const genre = answers.genre.choice; // Expected: Genre
  const interest = answers.interest.score; // Expected: number

  return { willBuy, genre, interest };
}

// Mock responses for demonstration without making an API request.
export { binaryExample, classificationExample, scoringExample };

// Key takeaway: We know the expected response type, not its value.
// TypeScript interfaces alone do not validate API responses at runtime.
