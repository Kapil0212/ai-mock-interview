import { useEffect, useRef, useState } from "react";

import {
  submitAnswer,
  endSession,
  transcribeAudio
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

  const [recording, setRecording] = useState(false);
  const [starting, setStarting] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [audioBlob, setAudioBlob] = useState(null);

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const busyRef = useRef(false);
  const activeRef = useRef(true);

  const busy =
    starting || recording || transcribing || loading;

  useEffect(() => {
    localStorage.setItem(draftKey, transcript);
  }, [draftKey, transcript]);

  useEffect(() => {
    activeRef.current = true;

    return () => {
      activeRef.current = false;

      clearTimeout(timerRef.current);

      if (recorderRef.current) {
        recorderRef.current.onstop = null;

        if (recorderRef.current.state !== "inactive") {
          recorderRef.current.stop();
        }
      }

      streamRef.current?.getTracks().forEach(
        (track) => track.stop()
      );

      window.speechSynthesis?.cancel();
    };
  }, []);

  function speakQuestion() {
    if (!window.speechSynthesis) {
      setError("Voice playback unavailable.");
      return;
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
    };

    window.speechSynthesis.speak(utterance);
  }

  async function convertAudio(blob) {
    if (busyRef.current) return;

    busyRef.current = true;
    setTranscribing(true);
    setError("");

    try {
      const text = await transcribeAudio(
        session.sessionId,
        blob
      );

      if (activeRef.current) {
        setTranscript((previous) =>
          `${previous} ${text}`.trim().slice(0, 20000)
        );

        setAudioBlob(null);
      }
    } catch (error) {
      if (activeRef.current) {
        setError(
          error.message +
          " Retry transcription or type your answer."
        );
      }
    } finally {
      busyRef.current = false;

      if (activeRef.current) {
        setTranscribing(false);
      }
    }
  }

  async function startRecording() {
    if (busy || busyRef.current || recorderRef.current) return;

    setError("");
    setStarting(true);
    setAudioBlob(null);

    window.speechSynthesis?.cancel();
    setSpeaking(false);

    try {
      if (
        !navigator.mediaDevices?.getUserMedia ||
        !window.MediaRecorder
      ) {
        throw new Error(
          "Audio recording is unsupported in this browser."
        );
      }

      const stream =
        await navigator.mediaDevices.getUserMedia({
          audio: true
        });

      if (!activeRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;

      const preferredTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/ogg;codecs=opus",
        "audio/mp4"
      ];

      const mimeType = preferredTypes.find(
        (type) => MediaRecorder.isTypeSupported(type)
      );

      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType } : {}
      );

      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        clearTimeout(timerRef.current);

        stream.getTracks().forEach(
          (track) => track.stop()
        );

        recorderRef.current = null;
        streamRef.current = null;

        if (!activeRef.current) return;

        setRecording(false);

        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || mimeType || "audio/webm"
        });

        if (!blob.size) {
          setError("No audio recorded. Please try again.");
          return;
        }

        if (blob.size > 10 * 1024 * 1024) {
          setError("Recording is too large. Record a shorter answer.");
          return;
        }

        setAudioBlob(blob);

        await convertAudio(blob);
      };

      recorder.onerror = () => {
        setError("Recording failed. Please try again.");

        if (recorder.state !== "inactive") {
          recorder.stop();
        }
      };

      recorder.start();

      setRecording(true);

      timerRef.current = setTimeout(() => {
        if (recorder.state === "recording") {
          recorder.stop();
        }
      }, 120000);

    } catch (error) {
      streamRef.current?.getTracks().forEach(
        (track) => track.stop()
      );

      streamRef.current = null;
      recorderRef.current = null;

      setError(
        error.name === "NotAllowedError"
          ? "Microphone permission denied. Allow access and retry."
          : error.message
      );

      setRecording(false);
    } finally {
      setStarting(false);
    }
  }

  function stopRecording() {
    const recorder = recorderRef.current;

    if (recorder?.state === "recording") {
      recorder.stop();
    }
  }

  async function saveAnswer(skipped = false) {
    if (busy || busyRef.current) return;

    if (!skipped && !transcript.trim()) {
      setError("Please provide an answer.");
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
      setError(
        error.message + ". Your transcript has been preserved."
      );
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  }

  async function finishInterview() {
    if (busy || busyRef.current) return;

    if (!window.confirm("End this interview?")) return;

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
    (session.currentQuestionIndex /
      session.questions.length) * 100;

  return (
    <div className="interview-container">
      <h1>AI Voice Interview</h1>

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
          ? "Saving..."
          : starting
            ? "Requesting microphone access..."
            : transcribing
              ? "AI is converting your audio to text..."
              : recording
                ? "Recording your answer..."
                : speaking
                  ? "Interviewer is speaking..."
                  : "Ready"}
      </div>

      <div className="actions">
        <button
          onClick={speakQuestion}
          disabled={busy}
        >
          Listen / Repeat Question
        </button>

        <button
          onClick={startRecording}
          disabled={busy || speaking}
        >
          Start Microphone
        </button>

        <button
          onClick={stopRecording}
          disabled={!recording}
        >
          Stop Microphone
        </button>
      </div>

      <p className="subtitle">
        Record up to 2 minutes. Audio is sent to Gemini
        for transcription when you stop recording.
        Use synthetic interview answers for this demo.
      </p>

      {audioBlob && !transcribing && (
        <button
          onClick={() => convertAudio(audioBlob)}
          disabled={busy}
        >
          Retry Transcription
        </button>
      )}

      <label htmlFor="transcript">
        <strong>Your Answer / Transcript</strong>
      </label>

      <textarea
        id="transcript"
        rows={8}
        maxLength={20000}
        value={transcript}
        disabled={busy}
        onChange={(event) =>
          setTranscript(event.target.value)
        }
        placeholder="Record your answer or type here..."
      />

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      <button
        className="start-button"
        disabled={busy || !transcript.trim()}
        onClick={() => saveAnswer(false)}
      >
        Submit Answer
      </button>

      <div className="actions">
        <button
          disabled={busy}
          onClick={() => saveAnswer(true)}
        >
          Skip Question
        </button>

        <button
          className="danger-button"
          disabled={busy}
          onClick={finishInterview}
        >
          End Interview
        </button>
      </div>
    </div>
  );
}