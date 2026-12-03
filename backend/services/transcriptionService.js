import dotenv from "dotenv";

dotenv.config();

export async function transcribeAudio(file) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = "gemini-3.5-flash-lite";

  if (!apiKey) {
    throw new Error("Gemini API key is missing");
  }

  console.log("Transcription model:", model);
  console.log("Audio type:", file.mimetype);
  console.log("Audio size:", file.size);

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      signal: AbortSignal.timeout(60000),
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: "Transcribe this audio accurately. Return only the spoken words."
              },
              {
                inlineData: {
                  mimeType: file.mimetype.split(";")[0],
                  data: file.buffer.toString("base64")
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0
        }
      })
    }
  );

  const data = await response.json();

  console.log("Gemini status:", response.status);

  if (!response.ok) {
    console.error("Gemini error:", JSON.stringify(data, null, 2));

    throw new Error(
      `Transcription failed (${response.status}). Please retry.`
    );
  }

  const transcript = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join(" ")
    .trim();

  if (!transcript) {
    throw new Error("No speech detected.");
  }

  return transcript;
}