import { useState } from "react";
import { generateQuestions } from "../services/interviewApi";

const roles = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Software Engineer"
];

const skills = [
  "HTML",
  "CSS",
  "JavaScript",
  "React",
  "Node.js",
  "Express.js",
  "MongoDB",
  "SQL",
  "DSA"
];

const topics = [
  "Technical",
  "Projects",
  "HR",
  "Behavioral",
  "Problem Solving"
];

function InterviewSetup() {
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [difficulty, setDifficulty] = useState("Medium");
  const [questionCount, setQuestionCount] = useState(5);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [questions, setQuestions] = useState([]);

  function toggleSelection(value, setter) {
    setter((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value]
    );
  }

  async function handleStartInterview() {
    if (loading) return;

    setLoading(true);
    setError("");
    setQuestions([]);

    try {
      const generatedQuestions = await generateQuestions({
        roles: selectedRoles,
        skills: selectedSkills,
        topics: selectedTopics,
        difficulty,
        questionCount: Number(questionCount)
      });

      setQuestions(generatedQuestions);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="interview-container">
      <h1>AI Mock Interview</h1>

      <p className="subtitle">
        Configure your interview and practice your skills.
      </p>

      <fieldset disabled={loading}>
        <legend>Select Job Roles</legend>

        <div className="options">
          {roles.map((role) => (
            <button
              key={role}
              type="button"
              className={`option-button ${
                selectedRoles.includes(role) ? "selected" : ""
              }`}
              onClick={() =>
                toggleSelection(role, setSelectedRoles)
              }
            >
              {role}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset disabled={loading}>
        <legend>Select Skills</legend>

        <div className="options">
          {skills.map((skill) => (
            <button
              key={skill}
              type="button"
              className={`option-button ${
                selectedSkills.includes(skill) ? "selected" : ""
              }`}
              onClick={() =>
                toggleSelection(skill, setSelectedSkills)
              }
            >
              {skill}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset disabled={loading}>
        <legend>Select Topics</legend>

        <div className="options">
          {topics.map((topic) => (
            <button
              key={topic}
              type="button"
              className={`option-button ${
                selectedTopics.includes(topic) ? "selected" : ""
              }`}
              onClick={() =>
                toggleSelection(topic, setSelectedTopics)
              }
            >
              {topic}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="form-group">
        <label htmlFor="difficulty">Difficulty Level</label>

        <select
          id="difficulty"
          value={difficulty}
          disabled={loading}
          onChange={(event) =>
            setDifficulty(event.target.value)
          }
        >
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="questionCount">
          Number of Questions
        </label>

        <select
          id="questionCount"
          value={questionCount}
          disabled={loading}
          onChange={(event) =>
            setQuestionCount(Number(event.target.value))
          }
        >
          <option value={3}>3 Questions</option>
          <option value={5}>5 Questions</option>
          <option value={10}>10 Questions</option>
        </select>
      </div>

      <div className="summary">
        <h2>Interview Summary</h2>

        <p>
          <strong>Roles:</strong>{" "}
          {selectedRoles.join(", ") || "Not selected"}
        </p>

        <p>
          <strong>Skills:</strong>{" "}
          {selectedSkills.join(", ") || "Not selected"}
        </p>

        <p>
          <strong>Topics:</strong>{" "}
          {selectedTopics.join(", ") || "Not selected"}
        </p>

        <p>
          <strong>Difficulty:</strong> {difficulty}
        </p>

        <p>
          <strong>Questions:</strong> {questionCount}
        </p>
      </div>

      <button
        type="button"
        className="start-button"
        onClick={handleStartInterview}
        disabled={
          loading ||
          selectedRoles.length === 0 ||
          selectedSkills.length === 0 ||
          selectedTopics.length === 0
        }
      >
        {loading
          ? "Generating Questions..."
          : "Start Interview"}
      </button>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {questions.length > 0 && (
        <div className="generated-questions">
          <h2>Generated Questions</h2>

          {questions.map((question, index) => (
            <div
              key={question.id}
              className="question-card"
            >
              <h3>Question {index + 1}</h3>

              <p>{question.text}</p>

              <small>
                {question.topic} | {question.difficulty}
              </small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default InterviewSetup;