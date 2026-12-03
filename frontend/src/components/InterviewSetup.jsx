import { useState } from "react";
import { createSession } from "../services/interviewApi";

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

function Options({ title, values, selected, setter, loading }) {
  function toggle(value) {
    setter((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value]
    );
  }

  return (
    <fieldset disabled={loading}>
      <legend>{title}</legend>

      <div className="options">
        {values.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={selected.includes(value)}
            className={`option-button ${
              selected.includes(value) ? "selected" : ""
            }`}
            onClick={() => toggle(value)}
          >
            {value}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function InterviewSetup({ onStart }) {
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [difficulty, setDifficulty] = useState("Medium");
  const [questionCount, setQuestionCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const session = await createSession({
        roles: selectedRoles,
        skills: selectedSkills,
        topics: selectedTopics,
        difficulty,
        questionCount
      });

      onStart(session);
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
        Prepare, practice and improve with AI.
      </p>

      <Options
        title="Select Job Roles"
        values={roles}
        selected={selectedRoles}
        setter={setSelectedRoles}
        loading={loading}
      />

      <Options
        title="Select Skills"
        values={skills}
        selected={selectedSkills}
        setter={setSelectedSkills}
        loading={loading}
      />

      <Options
        title="Select Topics"
        values={topics}
        selected={selectedTopics}
        setter={setSelectedTopics}
        loading={loading}
      />

      <div className="form-group">
        <label htmlFor="difficulty">Difficulty</label>

        <select
          id="difficulty"
          value={difficulty}
          disabled={loading}
          onChange={(e) => setDifficulty(e.target.value)}
        >
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="count">Number of Questions</label>

        <select
          id="count"
          value={questionCount}
          disabled={loading}
          onChange={(e) =>
            setQuestionCount(Number(e.target.value))
          }
        >
          <option value={3}>3 Questions</option>
          <option value={5}>5 Questions</option>
          <option value={10}>10 Questions</option>
        </select>
      </div>

      <div className="summary">
        <h2>Interview Summary</h2>

        <p>Roles: {selectedRoles.join(", ") || "Not selected"}</p>
        <p>Skills: {selectedSkills.join(", ") || "Not selected"}</p>
        <p>Topics: {selectedTopics.join(", ") || "Not selected"}</p>
        <p>Difficulty: {difficulty}</p>
        <p>Questions: {questionCount}</p>
      </div>

      <button
        className="start-button"
        onClick={start}
        disabled={
          loading ||
          !selectedRoles.length ||
          !selectedSkills.length ||
          !selectedTopics.length
        }
      >
        {loading ? "Preparing Interview..." : "Start Interview"}
      </button>

      {error && (
        <p className="error-message" role="alert">{error}</p>
      )}
    </div>
  );
}