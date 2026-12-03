import { useEffect, useState } from "react";

import InterviewSetup from "./components/InterviewSetup";
import VoiceInterview from "./components/VoiceInterview";
import InterviewReport from "./components/InterviewReport";

import { getSession } from "./services/interviewApi";

import "./App.css";

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const savedId = localStorage.getItem("interviewSessionId");

      if (!savedId) {
        if (active) setLoading(false);
        return;
      }

      try {
        const savedSession = await getSession(savedId);

        if (active) {
          setSession(savedSession);
          setError("");
        }
      } catch (error) {
        if (active) setError(error.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, [retry]);

  function updateSession(updatedSession) {
    localStorage.setItem(
      "interviewSessionId",
      updatedSession.sessionId
    );

    setSession(updatedSession);
  }

  function restart() {
    if (session) {
      for (const question of session.questions) {
        localStorage.removeItem(
          `draft-${session.sessionId}-${question.id}`
        );
      }
    }

    localStorage.removeItem("interviewSessionId");
    setSession(null);
    setError("");
  }

  if (loading) {
    return (
      <div className="interview-container">
        <h2>Loading Interview...</h2>
      </div>
    );
  }

  if (error && !session) {
    return (
      <div className="interview-container">
        <h2>Unable to Restore Interview</h2>
        <p className="error-message">{error}</p>

        <button
          className="start-button"
          onClick={() => {
            setLoading(true);
            setError("");
            setRetry((value) => value + 1);
          }}
        >
          Retry
        </button>

        <button className="danger-button" onClick={restart}>
          Start New Interview
        </button>
      </div>
    );
  }

  if (!session) {
    return <InterviewSetup onStart={updateSession} />;
  }

  if (session.status === "completed") {
    return (
      <InterviewReport
        session={session}
        onUpdate={updateSession}
        onRestart={restart}
      />
    );
  }

  return (
    <VoiceInterview
      key={`${session.sessionId}-${session.currentQuestionIndex}`}
      session={session}
      onUpdate={updateSession}
    />
  );
}