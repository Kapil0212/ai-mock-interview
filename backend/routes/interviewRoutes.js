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

const router = express.Router();

const allowedRoles = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Software Engineer"
];

const allowedSkills = Object.keys(technicalQuestions);

const allowedTopics = [
  "Technical",
  ...Object.keys(topicQuestions)
];

function validSelection(values, allowedValues) {
  return (
    Array.isArray(values) &&
    values.length > 0 &&
    new Set(values).size === values.length &&
    values.every((value) => allowedValues.includes(value))
  );
}

function validateConfig(config) {
  if (!config) return false;

  return (
    validSelection(config.roles, allowedRoles) &&
    validSelection(config.skills, allowedSkills) &&
    validSelection(config.topics, allowedTopics) &&
    ["Easy", "Medium", "Hard"].includes(config.difficulty) &&
    [3, 5, 10].includes(config.questionCount)
  );
}

function handleError(res, error) {
  if (error.message === "Session not found") {
    return res.status(404).json({
      success: false,
      message: error.message
    });
  }

  if (
    error.message === "Invalid question order" ||
    error.message === "Interview is already completed" ||
    error.message.startsWith("Not enough questions")
  ) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  console.error(error);

  return res.status(500).json({
    success: false,
    message: "Internal server error"
  });
}

router.post("/questions", async (req, res) => {
  try {
    if (!validateConfig(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview configuration"
      });
    }

    const questions = await getQuestions(req.body);

    return res.json({
      success: true,
      questions
    });
  } catch (error) {
    return handleError(res, error);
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

    return res.status(201).json({
      success: true,
      session
    });
  } catch (error) {
    return handleError(res, error);
  }
});

router.get("/sessions/:sessionId", async (req, res) => {
  try {
    const session = await getSession(req.params.sessionId);

    return res.json({
      success: true,
      session
    });
  } catch (error) {
    return handleError(res, error);
  }
});

router.post(
  "/sessions/:sessionId/answers",
  async (req, res) => {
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

      return res.json({
        success: true,
        session
      });
    } catch (error) {
      return handleError(res, error);
    }
  }
);

router.post(
  "/sessions/:sessionId/end",
  async (req, res) => {
    try {
      const session = await endSession(
        req.params.sessionId
      );

      return res.json({
        success: true,
        session
      });
    } catch (error) {
      return handleError(res, error);
    }
  }
);

export default router;