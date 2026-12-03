# AI Voice Mock Interview

A full-stack mock interview application that allows
candidates to practice technical and behavioral interviews
using voice-based questions, speech transcription, and
AI-generated performance feedback.

## Features

- Multiple role, skill, and topic selection
- Difficulty and question count configuration
- Voice-based question playback
- Microphone recording
- AI-powered speech transcription
- Editable answer transcripts
- Repeat, submit, skip, and end interview controls
- Persistent interview sessions
- Structured AI evaluation reports
- Error handling and transcription retry

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Web Speech Synthesis API
- MediaRecorder API

### Backend
- Node.js
- Express.js
- Multer
- Firebase Admin SDK

### Database
- Firebase Cloud Firestore

### AI Integration
- Google Gemini API
- Gemini 3.5 Flash Lite for audio transcription
  and answer evaluation

## Architecture

React Frontend
    |
    | REST API
    v
Express Backend
    |
    |-- Question Provider
    |-- Session Service
    |-- Transcription Service
    |-- Evaluation Service
    |
    |-- Firebase Firestore
    |-- Gemini API

The frontend handles user interaction, question playback,
audio recording, and transcript editing.

The backend handles validation, interview sessions,
database operations, audio transcription, and evaluation.

API credentials remain on the backend.

## Question Provider

The application uses an isolated mock question provider
with a representative dataset of technical and behavioral
interview questions.

Direct integration with MargdarshakAI is not implemented.
The provider can be replaced with a documented integration
when access is available.

Difficulty currently changes the question instructions,
and role selection provides interview context.

## Project Structure

    ai-mock-interview/
    |-- frontend/
    |   |-- src/
    |   |   |-- components/
    |   |   |-- services/
    |   |   |-- App.jsx
    |   |   |-- App.css
    |   |-- package.json
    |
    |-- backend/
    |   |-- config/
    |   |-- data/
    |   |-- providers/
    |   |-- routes/
    |   |-- services/
    |   |-- server.js
    |   |-- package.json
    |
    |-- .gitignore
    |-- README.md

## Local Setup

### Prerequisites

- Node.js 22 or later
- npm
- Firebase project with Firestore enabled
- Google Gemini API key
- Browser with microphone and MediaRecorder support

### Clone Repository

```bash
git clone https://github.com/Kapil0212/ai-mock-interview.git
cd ai-mock-interview
```

### Backend Setup

```bash
cd backend
npm install
```

Create a .env file using .env.example.

Configure the Gemini API key and Firebase credentials.

Firebase credentials can be provided through the
FIREBASE_SERVICE_ACCOUNT environment variable or a local
serviceAccountKey.json file inside the backend directory.

Never commit these credentials.

Start the backend:

```bash
npm run dev
```

Backend URL:

http://localhost:5000

### Frontend Setup

Open a separate terminal.

```bash
cd frontend
npm install
```

Create a .env file using .env.example.

Start the frontend:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

## Environment Variables

### Backend

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| CLIENT_URL | Allowed frontend origin |
| GEMINI_API_KEY | Gemini API authentication |
| GEMINI_MODEL | Configured evaluation model |
| FIREBASE_SERVICE_ACCOUNT | Firebase credentials as JSON |

### Frontend

| Variable | Purpose |
|---|---|
| VITE_API_URL | Backend API base URL |

## API Endpoints

Base path: /api/interview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /questions | Generate questions |
| POST | /sessions | Create interview session |
| GET | /sessions/:sessionId | Retrieve session |
| POST | /sessions/:sessionId/answers | Submit answer |
| POST | /sessions/:sessionId/transcribe | Transcribe audio |
| POST | /sessions/:sessionId/end | End interview |
| POST | /sessions/:sessionId/evaluate | Generate evaluation |

## Database Schema

Firestore collection: interviewSessions

Each interview document contains:

- sessionId
- config
- questions
- answers
- currentQuestionIndex
- status
- evaluation
- createdAt
- updatedAt
- completedAt

Questions and answers are associated using unique
question identifiers.

Firestore transactions help maintain consistent session
progress and prevent duplicate answer submissions.

## Voice Interview Workflow

1. Candidate configures the interview.
2. Backend creates and stores the session.
3. Browser reads the current question aloud.
4. Candidate records an answer.
5. Recorded audio is uploaded to the backend.
6. Gemini converts audio into text.
7. Candidate reviews and edits the transcript.
8. Submitted answer is stored in Firestore.
9. Candidate completes the interview.
10. Gemini generates a structured evaluation report.

## Evaluation Criteria

Each answer is evaluated using:

- Technical accuracy
- Depth
- Clarity
- Relevance
- Communication

Each criterion is scored out of 10.

The combined score is normalized to 100.

The report includes individual feedback, overall score,
strengths, improvement areas, and reliability warnings.

Communication is evaluated from the transcript rather
than pronunciation or vocal delivery.

AI-generated scores should be treated as indicative
feedback rather than definitive hiring decisions.

## Testing

Manual development checks reported as successful:

- Firebase database connection
- Interview question generation
- Microphone recording
- Gemini audio transcription
- AI evaluation generation

A transcription failure was encountered when the previous
Gemini model returned HTTP 404. The model was updated to
Gemini 3.5 Flash Lite, and transcription was restored.

Additional checks to complete:

- Session recovery after refresh
- Microphone permission denial and recovery
- Duplicate submission handling
- Report persistence
- Production build and deployed application testing

## Security

- Backend-only API credentials
- Environment variable configuration
- Git-ignored secret files
- Request validation
- Audio upload size limits
- API request timeouts
- Synthetic interview data

## Known Limitations

- Transcription occurs after recording stops.
- Recordings are limited to two minutes.
- Unsubmitted audio is not restored after refresh.
- Speech playback depends on browser support.
- AI services require internet access and available quota.
- Transcription currently uses a fixed Gemini model.
- Authentication and per-user authorization are not
  implemented.
- Production-grade API rate limiting is not implemented.
- Questions are supplied by a mock provider.

## Future Improvements

- Documented MargdarshakAI API integration
- Streaming speech transcription
- User authentication
- Interview history dashboard
- API rate limiting
- More extensive automated testing
- Configurable transcription providers

## Assignment

Developed for the Full Stack Developer Intern assignment
for MargdarshakAI / Finendo.