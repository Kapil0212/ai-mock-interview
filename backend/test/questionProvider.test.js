import test from "node:test";
import assert from "node:assert/strict";
import { getQuestions } from "../providers/questionProvider.js";

test("Generates five unique questions", async () => {
  const questions = await getQuestions({
    roles: ["Frontend Developer"],
    skills: ["React", "JavaScript"],
    topics: ["Technical", "HR"],
    difficulty: "Medium",
    questionCount: 5
  });

  assert.equal(questions.length, 5);

  const ids = new Set(
    questions.map((question) => question.id)
  );

  assert.equal(ids.size, 5);

  const texts = new Set(
    questions.map((question) => question.text)
  );

  assert.equal(texts.size, 5);
});

test("Rejects insufficient questions", async () => {
  await assert.rejects(
    () =>
      getQuestions({
        roles: ["Frontend Developer"],
        skills: ["React"],
        topics: ["Technical"],
        difficulty: "Easy",
        questionCount: 10
      }),
    /Not enough questions/
  );
});