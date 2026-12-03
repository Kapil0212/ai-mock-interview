import express from "express";
import { getQuestions } from "../providers/questionProvider.js";

const router = express.Router();

router.post("/questions", async (req, res) => {
  try {
    const {
      roles,
      skills,
      topics,
      difficulty,
      questionCount
    } = req.body;

    if (
      !Array.isArray(roles) ||
      roles.length === 0 ||
      !Array.isArray(skills) ||
      skills.length === 0 ||
      !Array.isArray(topics) ||
      topics.length === 0 ||
      !["Easy", "Medium", "Hard"].includes(difficulty) ||
      ![3, 5, 10].includes(questionCount)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview configuration"
      });
    }

    const questions = await getQuestions({
      roles,
      skills,
      topics,
      difficulty,
      questionCount
    });

    return res.status(200).json({
      success: true,
      questions
    });

  } catch (error) {
    if (error.message.startsWith("Not enough questions")) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate questions"
    });
  }
});

export default router;