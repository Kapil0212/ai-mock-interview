import { useState } from "react";

const availableRoles = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Software Engineer",
];

const availableSkills = [
  "HTML",
  "CSS",
  "JavaScript",
  "React",
  "Node.js",
  "Express.js",
  "MongoDB",
  "SQL",
  "DSA",
];

const availableTopics = [
  "Technical",
  "Projects",
  "HR",
  "Behavioral",
  "Problem Solving",
];

function InterviewSetup() {
  const [roles, setRoles] = useState([]);
  const [skills, setSkills] = useState([]);
  const [topics, setTopics] = useState([]);
  const [difficulty, setDifficulty] = useState("Medium");
  const [questionCount, setQuestionCount] = useState(5);
  const [showSummary, setShowSummary] = useState(false);

  function toggleSelection(item, setSelection) {
    setSelection((previous) =>
      previous.includes(item)
        ? previous.filter((value) => value !== item)
        : [...previous, item]
    );

    setShowSummary(false);
  }

  const isValid =
    roles.length > 0 &&
    skills.length > 0 &&
    topics.length > 0;

  function handleSubmit(e) {
    e.preventDefault();

    if (isValid) {
      setShowSummary(true);
    }
  }

  return (
    <div className="setup-container">
      <div className="setup-card">
        <span className="tag">AI MOCK INTERVIEW</span>

        <h1>Prepare for your next interview</h1>

        <p className="subtitle">
          Customize your interview based on your career goals.
        </p>

        <form onSubmit={handleSubmit}>
          <fieldset className="form-group">
            <legend>Select Job Roles</legend>

            <div className="options-container">
              {availableRoles.map((role) => (
                <button
                  type="button"
                  key={role}
                  aria-pressed={roles.includes(role)}
                  className={`option-btn ${
                    roles.includes(role) ? "selected" : ""
                  }`}
                  onClick={() => toggleSelection(role, setRoles)}
                >
                  {role}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="form-group">
            <legend>Select Skills</legend>

            <div className="options-container">
              {availableSkills.map((skill) => (
                <button
                  type="button"
                  key={skill}
                  aria-pressed={skills.includes(skill)}
                  className={`option-btn ${
                    skills.includes(skill) ? "selected" : ""
                  }`}
                  onClick={() => toggleSelection(skill, setSkills)}
                >
                  {skill}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="form-group">
            <legend>Select Interview Topics</legend>

            <div className="options-container">
              {availableTopics.map((topic) => (
                <button
                  type="button"
                  key={topic}
                  aria-pressed={topics.includes(topic)}
                  className={`option-btn ${
                    topics.includes(topic) ? "selected" : ""
                  }`}
                  onClick={() => toggleSelection(topic, setTopics)}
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
              onChange={(e) => {
                setDifficulty(e.target.value);
                setShowSummary(false);
              }}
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
              onChange={(e) => {
                setQuestionCount(Number(e.target.value));
                setShowSummary(false);
              }}
            >
              <option value={3}>3 Questions</option>
              <option value={5}>5 Questions</option>
              <option value={10}>10 Questions</option>
            </select>
          </div>

          <button
            type="submit"
            className="primary-btn"
            disabled={!isValid}
          >
            Review Interview
          </button>
        </form>

        {showSummary && (
          <section className="summary-card">
            <h2>Interview Summary</h2>

            <p><strong>Roles:</strong> {roles.join(", ")}</p>
            <p><strong>Skills:</strong> {skills.join(", ")}</p>
            <p><strong>Topics:</strong> {topics.join(", ")}</p>
            <p><strong>Difficulty:</strong> {difficulty}</p>
            <p><strong>Questions:</strong> {questionCount}</p>

            <button className="primary-btn" disabled>
              Start Interview
            </button>
          </section>
        )}
      </div>
    </div>
  );
}

export default InterviewSetup;