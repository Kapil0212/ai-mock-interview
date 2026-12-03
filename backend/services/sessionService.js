import db from "../config/firebase.js";
import { getQuestions } from "../providers/questionProvider.js";
import { randomUUID } from "node:crypto";

const sessions = db.collection("interviewSessions");

export async function createSession(config) {
  const questions = await getQuestions(config);

  const sessionId = randomUUID();

  const session = {
    sessionId,
    config,
    questions,
    answers: [],
    currentQuestionIndex: 0,
    status: "in_progress",
    evaluation: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    completedAt: null
  };

  await sessions.doc(sessionId).set(session);

  return session;
}

export async function getSession(sessionId) {
  const snapshot = await sessions.doc(sessionId).get();

  if (!snapshot.exists) {
    throw new Error("Session not found");
  }

  return snapshot.data();
}

export async function submitAnswer(
  sessionId,
  questionId,
  transcript,
  skipped = false
) {
  const ref = sessions.doc(sessionId);

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);

    if (!snapshot.exists) {
      throw new Error("Session not found");
    }

    const session = snapshot.data();

    const existingAnswer = session.answers.find(
      (answer) => answer.questionId === questionId
    );

    if (existingAnswer) {
      return session;
    }

    if (session.status !== "in_progress") {
      throw new Error("Interview is already completed");
    }

    const currentQuestion =
      session.questions[session.currentQuestionIndex];

    if (!currentQuestion || currentQuestion.id !== questionId) {
      throw new Error("Invalid question order");
    }

    const answer = {
      questionId,
      transcript: skipped ? "" : transcript.trim(),
      skipped,
      submittedAt: new Date().toISOString()
    };

    const answers = [...session.answers, answer];

    const nextIndex = session.currentQuestionIndex + 1;

    const isCompleted =
      nextIndex >= session.questions.length;

    const updates = {
      answers,
      currentQuestionIndex: nextIndex,
      status: isCompleted ? "completed" : "in_progress",
      updatedAt: new Date().toISOString(),
      completedAt: isCompleted
        ? new Date().toISOString()
        : null
    };

    transaction.update(ref, updates);

    return {
      ...session,
      ...updates
    };
  });
}

export async function endSession(sessionId) {
  const ref = sessions.doc(sessionId);

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);

    if (!snapshot.exists) {
      throw new Error("Session not found");
    }

    const session = snapshot.data();

    if (session.status === "completed") {
      return session;
    }

    const updates = {
      status: "completed",
      completedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    transaction.update(ref, updates);

    return {
      ...session,
      ...updates
    };
  });
}