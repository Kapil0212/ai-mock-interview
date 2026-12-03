import { useState } from "react";
import { evaluateSession } from "../services/interviewApi";

export default function InterviewReport({
  session,
  onUpdate,
  onRestart
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const evaluation = session.evaluation;

  async function generateReport() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const result = await evaluateSession(
        session.sessionId
      );

      onUpdate({
        ...session,
        evaluation: result
      });
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="interview-container">
      <h1>Interview Report</h1>

      <p className="subtitle">
        Your interview has been completed.
      </p>

      <div className="summary">
        <p>Total Questions: {session.questions.length}</p>

        <p>
          Answered:{" "}
          {session.answers.filter((answer) => !answer.skipped).length}
        </p>
      </div>

      {!evaluation && (
        <button
          className="start-button"
          disabled={loading}
          onClick={generateReport}
        >
          {loading
            ? "AI is evaluating your answers..."
            : "Generate AI Evaluation"}
        </button>
      )}

      {error && (
        <p className="error-message" role="alert">{error}</p>
      )}

      {evaluation && (
        <>
          <div className="score-card">
            <p>Overall Interview Score</p>
            <h2>{evaluation.overallScore}/100</h2>
          </div>

          <div className="summary">
            <h2>Strengths</h2>

            <ul>
              {evaluation.strengths.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>

            <h2>Areas for Improvement</h2>

            <ul>
              {evaluation.improvements.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>

            <h2>Overall Feedback</h2>
            <p>{evaluation.feedback}</p>
          </div>

          <h2>Question-wise Evaluation</h2>

          {evaluation.answers.map((answer, index) => (
            <div className="question-card" key={answer.questionId}>
              <h3>Question {index + 1}</h3>

              <p>{answer.question}</p>

              <p>
                <strong>Your Answer:</strong>{" "}
                {answer.transcript || "Not answered"}
              </p>

              <h3>Score: {answer.score}/100</h3>

              <p>Technical Accuracy: {answer.technicalAccuracy}/10</p>
              <p>Depth: {answer.depth}/10</p>
              <p>Clarity: {answer.clarity}/10</p>
              <p>Relevance: {answer.relevance}/10</p>
              <p>Communication: {answer.communication}/10</p>

              <p>
                <strong>Feedback:</strong> {answer.feedback}
              </p>

              {answer.unreliable && (
                <p className="error-message">
                  Limited evidence. This score may be unreliable.
                </p>
              )}
            </div>
          ))}

          <p className="subtitle">
            AI-generated feedback is for practice and may contain errors.
            Communication is assessed from the transcript, not audio delivery.
          </p>
        </>
      )}

      <button
        className="start-button"
        disabled={loading}
        onClick={onRestart}
      >
        Start New Interview
      </button>
    </div>
  );
}