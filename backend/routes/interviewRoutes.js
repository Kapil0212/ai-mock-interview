import express from "express";
import { getQuestions } from "../providers/questionProvider.js";

import {
  technicalQuestions,
  topicQuestions
} from "../data/questionBank.js";

import {
  createSession,
  getSession,
  submitAnswer,
  endSession
} from "../services/sessionService.js";

import {
  evaluateSession
} from "../services/evaluationService.js";

const router = express.Router();

const roles = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Software Engineer"
];

const skills = Object.keys(technicalQuestions);

const topics = [
  "Technical",
  ...Object.keys(topicQuestions)
];

function validSelection(values, allowed) {
  return (
    Array.isArray(values) &&
    values.length > 0 &&
    new Set(values).size === values.length &&
    values.every((value) => allowed.includes(value))
  );
}

function validateConfig(config) {
  return config &&
    validSelection(config.roles, roles) &&
    validSelection(config.skills, skills) &&
    validSelection(config.topics, topics) &&
    ["Easy", "Medium", "Hard"].includes(config.difficulty) &&
    [3, 5, 10].includes(config.questionCount);
}

function handleError(res, error) {
  const message = error.message;

  if (message === "Session not found") {
    return res.status(404).json({
      success: false,
      message
    });
  }

  if (
    message === "Invalid question order" ||
    message === "Interview is already completed" ||
    message === "Complete the interview first" ||
    message.startsWith("Not enough questions")
  ) {
    return res.status(400).json({
      success: false,
      message
    });
  }

  console.error(message);

  return res.status(500).json({
    success: false,
    message: "Request failed. Please try again."
  });
}

router.param("sessionId", (req, res, next, id) => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid session ID"
    });
  }

  next();
});

router.post("/questions", async (req, res) => {
  try {
    if (!validateConfig(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview configuration"
      });
    }

    const questions = await getQuestions(req.body);

    res.json({ success: true, questions });
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/sessions", async (req, res) => {
  try {
    if (!validateConfig(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview configuration"
      });
    }

    const {
      roles,
      skills,
      topics,
      difficulty,
      questionCount
    } = req.body;

    const session = await createSession({
      roles,
      skills,
      topics,
      difficulty,
      questionCount
    });

    res.status(201).json({
      success: true,
      session
    });
  } catch (error) {
    handleError(res, error);
  }
});

router.get("/sessions/:sessionId", async (req, res) => {
  try {
    const session = await getSession(req.params.sessionId);

    res.json({ success: true, session });
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/sessions/:sessionId/answers", async (req, res) => {
  try {
    const {
      questionId,
      transcript = "",
      skipped = false
    } = req.body || {};

    if (
      typeof questionId !== "string" ||
      !questionId ||
      typeof transcript !== "string" ||
      typeof skipped !== "boolean" ||
      transcript.length > 20000 ||
      (!skipped && !transcript.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid answer"
      });
    }

    const session = await submitAnswer(
      req.params.sessionId,
      questionId,
      transcript,
      skipped
    );

    res.json({ success: true, session });
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/sessions/:sessionId/end", async (req, res) => {
  try {
    const session = await endSession(req.params.sessionId);

    res.json({ success: true, session });
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/sessions/:sessionId/evaluate", async (req, res) => {
  try {
    const evaluation = await evaluateSession(
      req.params.sessionId
    );

    res.json({
      success: true,
      evaluation
    });
  } catch (error) {
    handleError(res, error);
  }
});

export default router;