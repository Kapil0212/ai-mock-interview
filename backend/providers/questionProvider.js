import { randomUUID } from "node:crypto";
import {
  technicalQuestions,
  topicQuestions
} from "../data/questionBank.js";

export async function getQuestions(config) {
  const {
    roles = [],
    skills = [],
    topics = [],
    difficulty = "Medium",
    questionCount = 5
  } = config;

  if (![3, 5, 10].includes(questionCount)) {
    throw new Error("Invalid question count");
  }

  if (!["Easy", "Medium", "Hard"].includes(difficulty)) {
    throw new Error("Invalid difficulty");
  }

  const groups = [];

  if (topics.includes("Technical")) {
    for (const skill of skills) {
      if (Object.hasOwn(technicalQuestions, skill)) {
        groups.push({
          topic: skill,
          questions: technicalQuestions[skill]
        });
      }
    }
  }

  for (const topic of topics) {
    if (Object.hasOwn(topicQuestions, topic)) {
      groups.push({
        topic,
        questions: topicQuestions[topic]
      });
    }
  }

  const selected = [];
  const usedQuestions = new Set();

  for (let i = 0; i < 4; i++) {
    for (const group of groups) {
      if (selected.length === questionCount) break;

      const question = group.questions[i];

      if (!question || usedQuestions.has(question)) {
        continue;
      }

      usedQuestions.add(question);

      let text = question;

      if (difficulty === "Medium") {
        text += " Explain with an example.";
      }

      if (difficulty === "Hard") {
        text += " Explain in depth, including limitations or trade-offs.";
      }

      selected.push({
        id: randomUUID(),
        text,
        topic: group.topic,
        difficulty,
        roles
      });
    }

    if (selected.length === questionCount) break;
  }

  if (selected.length < questionCount) {
    throw new Error(
      "Not enough questions. Select more skills or topics."
    );
  }

  return selected;
}