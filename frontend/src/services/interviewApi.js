const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, method = "GET", body) {
  const response = await fetch(
    `${API_URL}/api/interview${path}`,
    {
      method,
      headers: {
        "Content-Type": "application/json"
      },
      signal: AbortSignal.timeout(90000),
      ...(body !== undefined
        ? { body: JSON.stringify(body) }
        : {})
    }
  );

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export async function generateQuestions(config) {
  const data = await request("/questions", "POST", config);
  return data.questions;
}

export async function createSession(config) {
  const data = await request("/sessions", "POST", config);
  return data.session;
}

export async function getSession(id) {
  const data = await request(`/sessions/${id}`);
  return data.session;
}

export async function submitAnswer(id, answer) {
  const data = await request(
    `/sessions/${id}/answers`,
    "POST",
    answer
  );

  return data.session;
}

export async function endSession(id) {
  const data = await request(
    `/sessions/${id}/end`,
    "POST"
  );

  return data.session;
}

export async function evaluateSession(id) {
  const data = await request(
    `/sessions/${id}/evaluate`,
    "POST"
  );

  return data.evaluation;
}

export async function transcribeAudio(id, audioBlob) {
  const formData = new FormData();

  formData.append("audio", audioBlob, "answer");

  const response = await fetch(
    `${API_URL}/api/interview/sessions/${id}/transcribe`,
    {
      method: "POST",
      body: formData,
      signal: AbortSignal.timeout(90000)
    }
  );

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Audio transcription failed");
  }

  return data.transcript;
}