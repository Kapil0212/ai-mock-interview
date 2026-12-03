const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function generateQuestions(config) {
  const response = await fetch(
    `${API_URL}/api/interview/questions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(config)
    }
  );

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || "Failed to generate questions"
    );
  }

  return data.questions;
}