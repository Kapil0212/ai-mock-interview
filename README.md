# AI Voice Mock Interview

A full-stack AI-powered mock interview application that helps candidates practice technical and behavioral interviews through voice interaction and structured AI feedback.

## Features

- Multiple role, skill, and topic selection
- Configurable difficulty and question count
- Text-to-speech question playback
- Microphone-based answer recording
- AI-powered speech-to-text transcription
- Editable answer transcripts
- Repeat, submit, skip, and end interview controls
- Persistent interview sessions using Firebase
- AI-generated performance evaluation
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
- Gemini API for answer evaluation

## Architecture

```text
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
      |-- Google Gemini API
```

The frontend handles user interaction, question playback, audio recording, and transcript editing.

The backend handles request validation, interview sessions, database operations, transcription, and evaluation.

All API credentials remain on the backend.

## Question Provider

The application uses an isolated mock question provider with a representative dataset of technical and behavioral interview questions.

Direct integration with MargdarshakAI is not implemented. The provider can be replaced with a documented integration when access becomes available.

Difficulty changes question instructions, while role selection provides interview context.

## Project Structure

```text
ai-mock-interview/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
├── backend/
│   ├── config/
│   ├── data/
│   ├── providers/
│   ├── routes/
│   ├── services/
│   ├── server.js
│   └── package.json
├── .gitignore
└── README.md
```

## Local Installation

### Prerequisites

- Node.js 22 or later
- npm
- Firebase project with Firestore enabled
- Google Gemini API key
- Browser with microphone support

### Clone the Repository

```bash
git clone https://github.com/Kapil0212/ai-mock-interview.git
cd ai-mock-interview
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example`.

```env
PORT=5000
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
FIREBASE_SERVICE_ACCOUNT=your_service_account_json
```

Set `FIREBASE_SERVICE_ACCOUNT` to the complete Firebase service-account JSON.
Use a newly generated credential in your deployment environment, such as
Render's environment settings.

Never commit API keys or Firebase credentials.

Start the backend:

```bash
npm run dev
```

Backend URL: http://localhost:5000

### Frontend Setup

Open another terminal from the project root.

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Frontend URL: http://localhost:5173

## API Endpoints

Base path: `/api/interview`

| Method | Endpoint | Description |
|---|---|---|
| POST | /questions | Generate questions |
| POST | /sessions | Create interview session |
| GET | /sessions/:sessionId | Retrieve session |
| POST | /sessions/:sessionId/answers | Submit answer |
| POST | /sessions/:sessionId/transcribe | Transcribe audio |
| POST | /sessions/:sessionId/end | End interview |
| POST | /sessions/:sessionId/evaluate | Generate evaluation |

## Database Schema

Firestore collection: `interviewSessions`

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

Firestore transactions help maintain consistent session progress and prevent duplicate answer submissions.

## Interview Workflow

1. Select roles, skills, topics, and difficulty.
2. Configure the number of questions.
3. Create an interview session.
4. Listen to the interview question.
5. Record an answer using the microphone.
6. Convert recorded audio into text.
7. Review and edit the transcript.
8. Submit the answer or skip the question.
9. Complete the interview.
10. Generate an AI evaluation report.

## Evaluation Criteria

Each answer is evaluated using five criteria:

- Technical accuracy
- Depth
- Clarity
- Relevance
- Communication

Each criterion is scored out of 10, and the combined score is normalized to 100.

The evaluation report includes:

- Overall performance score
- Individual answer scores
- Question-wise feedback
- Strengths
- Areas for improvement
- Reliability warnings

Communication is evaluated from the transcript rather than pronunciation or vocal delivery.

AI-generated feedback is intended for interview practice, not definitive hiring decisions.

## Error Handling

The application includes:

- Input validation
- Microphone permission error handling
- Audio transcription retry
- API request timeouts
- Audio upload size limits
- Duplicate answer protection
- Session recovery functionality

## Testing

Development checks completed:

- Firebase database connection
- Question generation
- Microphone recording
- Audio transcription
- AI evaluation generation

During development, the previous Gemini model returned an HTTP 404 error. Updating the transcription model resolved the issue.

Additional testing includes session recovery, microphone permission recovery, duplicate submissions, report persistence, and production deployment verification. These checks are pending final verification.

Automated question provider tests can be run from the backend directory:

```bash
node --test
```

## Security

- Environment-based configuration
- Backend-only API credentials
- Git-ignored secret files
- Request validation
- Audio upload size restrictions
- API request timeouts

Use synthetic interview data when testing the application.

## Known Limitations

- Transcription occurs after recording stops.
- Audio recordings are limited to two minutes.
- Unsubmitted audio is not restored after refresh.
- Voice playback depends on browser support.
- AI functionality depends on internet access and API quota.
- Transcription currently uses a fixed Gemini model.
- User authentication is not implemented.
- Production-grade rate limiting is not implemented.
- Questions are generated using a mock question provider.

## Future Improvements

- Real-time speech transcription
- Documented MargdarshakAI API integration
- User authentication
- Interview history dashboard
- Advanced analytics
- API rate limiting
- Additional automated tests

## Deployment

Deployment is currently pending.

## Author

Kapil Kumar

GitHub: https://github.com/Kapil0212

## Assignment

AI Voice Mock Interview - Full Stack Developer Assignment
