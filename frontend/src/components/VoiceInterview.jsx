import { useEffect, useRef, useState } from "react";

import {
  submitAnswer,
  endSession
} from "../services/interviewApi";

export default function VoiceInterview({
  session,
  onUpdate
}) {
  const question =
    session.questions[session.currentQuestionIndex];

  const draftKey =
    `draft-${session.sessionId}-${question.id}`;

  const [transcript, setTranscript] = useState(
    () => localStorage.getItem(draftKey) || ""
  );

  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const recognitionRef = useRef(null);
  const busyRef = useRef(false);

  useEffect(() => {
    localStorage.setItem(draftKey, transcript);
  }, [draftKey, transcript]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.abort();
      }

      window.speechSynthesis?.cancel();
    };
  }, []);

  function speakQuestion() {
    if (!window.speechSynthesis) {
      setError("Voice playback is unavailable. Read the question.");
      return;
    }

    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(
      question.text
    );

    utterance.lang = "en-US";
    utterance.rate = 0.9;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);

    utterance.onerror = () => {
      setSpeaking(false);
      setError("Voice playback interrupted. You can repeat the question.");
    };

    window.speechSynthesis.speak(utterance);
  }

  function startListening() {
    if (recognitionRef.current || listening || loading) return;

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Speech recognition is unsupported. Use Chrome or type your answer."
      );
      return;
    }

    window.speechSynthesis?.cancel();
    setSpeaking(false);
    setError("");

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    const previousText = transcript;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event) => {
      let spokenText = "";

      for (let i = 0; i < event.results.length; i++) {
        spokenText += event.results[i][0].transcript + " ";
      }

      setTranscript(
        `${previousText} ${spokenText}`.trim()
      );
    };

    recognition.onerror = (event) => {
      setListening(false);

      if (event.error !== "aborted") {
        setError(
          `Microphone error: ${event.error}. Retry or type your answer.`
        );
      }
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setError("Could not start microphone. Please retry.");
    }
  }

  function stopListening() {
    recognitionRef.current?.stop();
  }

  async function saveAnswer(skipped = false) {
    if (busyRef.current) return;

    if (!skipped && !transcript.trim()) {
      setError("Please provide an answer or skip the question.");
      return;
    }

    busyRef.current = true;
    setLoading(true);
    setError("");

    window.speechSynthesis?.cancel();

    try {
      const updatedSession = await submitAnswer(
        session.sessionId,
        {
          questionId: question.id,
          transcript: skipped ? "" : transcript,
          skipped
        }
      );

      localStorage.removeItem(draftKey);

      onUpdate(updatedSession);
    } catch (error) {
      setError(error.message + ". Your draft has been preserved.");
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  }

  async function finishInterview() {
    if (busyRef.current) return;

    if (!window.confirm("Are you sure you want to end the interview?")) {
      return;
    }

    busyRef.current = true;
    setLoading(true);
    setError("");

    try {
      const updatedSession = await endSession(
        session.sessionId
      );

      localStorage.removeItem(draftKey);
      onUpdate(updatedSession);
    } catch (error) {
      setError(error.message);
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  }

  const progress =
    (session.currentQuestionIndex / session.questions.length) * 100;

  return (
    <div className="interview-container">
      <h1>Voice Interview</h1>

      <p className="subtitle">
        Question {session.currentQuestionIndex + 1} of{" "}
        {session.questions.length}
      </p>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="question-card">
        <small>
          {question.topic} | {question.difficulty}
        </small>

        <h2>{question.text}</h2>
      </div>

      <div className="voice-status" aria-live="polite">
        {loading
          ? "Saving answer..."
          : listening
            ? "Listening to your answer..."
            : speaking
              ? "Interviewer is speaking..."
              : "Ready"}
      </div>

      <div className="actions">
        <button
          onClick={speakQuestion}
          disabled={loading || listening}
        >
          {speaking ? "Repeat Question" : "Listen to Question"}
        </button>

        <button
          onClick={startListening}
          disabled={listening || loading || speaking}
        >
          Start Microphone
        </button>

        <button
          onClick={stopListening}
          disabled={!listening}
        >
          Stop Microphone
        </button>
      </div>

      <label htmlFor="transcript">
        <strong>Your Answer / Transcript</strong>
      </label>

      <textarea
        id="transcript"
        value={transcript}
        onChange={(e) => setTranscript(e.target.value)}
        placeholder="Speak using the microphone or type your answer..."
        rows={8}
        maxLength={20000}
        disabled={loading || listening}
      />

      {error && (
        <p className="error-message" role="alert">{error}</p>
      )}

      <button
        className="start-button"
        disabled={loading || listening || !transcript.trim()}
        onClick={() => saveAnswer(false)}
      >
        {loading ? "Please wait..." : "Submit Answer"}
      </button>

      <div className="actions">
        <button
          disabled={loading || listening}
          onClick={() => saveAnswer(true)}
        >
          Skip Question
        </button>

        <button
          className="danger-button"
          disabled={loading || listening}
          onClick={finishInterview}
        >
          End Interview
        </button>
      </div>
    </div>
  );
}