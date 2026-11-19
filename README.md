# EduModern Frontend

EduModern is an AI-assisted course platform. This React app provides a public course catalog, a student learning room with lesson chat and downloadable notes, and dashboards for instructors and administrators.

[Live demo](https://edu-modern-alpha.vercel.app/) · [Backend repository](https://github.com/Marwan-Essam55/EduModern-Back-end)

## Screenshots

### Sign-in and demo roles

![EduModern sign-in screen with demo entry points for students, instructors, and admins](docs/images/sign-in.png)

### Student learning room

![EduModern learning room with a video lesson, Quick AI Q&A tab, and course outline](docs/images/learning-room.png)

## What each role can do

| Role | Routes and actions |
| --- | --- |
| Visitor | View the landing page and course catalog, create a student account, or sign in. |
| Student | Browse and enroll in courses, open My Courses (`/my-courses`), and watch lessons, mark them complete, ask questions, or take notes in the learning room (`/learn/:courseId`). |
| Instructor | Open the instructor dashboard (`/instructor`) and course management (`/courses-dashboard`). The management UI provides course creation, editing and deletion, lesson video uploads, and a form for lesson resource records. |
| Admin | Open the user directory and instructor registration form (`/admin`). The `/super-admin` route also requires the Admin role and includes prototype user-management actions that update local state. |
| Any signed-in role | Open `/profile`. |

The sign-in screen has demo entry points for all three roles. If demo sign-in with the API fails, the app can open the relevant screens with a local demo token. Protected API calls still require a server-issued JWT. Some dashboards fall back to sample data or local changes when their requests fail. The catalog's payment form simulates payment before attempting enrollment.

## Lesson chat and notes

- **Quick AI Q&A.** Type a question in English or Arabic, or select a suggested prompt. The app sends the current lesson ID and question to `POST /api/Chat/Ask`, and the API uses the transcript stored for that lesson ID as Gemini's context. Messages live in browser memory while the chat is open. Each request sends a single question. The learning room is Student-only in the UI, while the chat endpoint accepts anonymous requests.
- **Notes.** Type in the Notes tab and choose **Download Notes (.txt)** to save the current text as `Lesson_Notes.txt`. Download is enabled when the text contains a non-whitespace character. The scratchpad lives in component state and is cleared when the tab unmounts or the page reloads. It has no playback timestamps, persistent storage, or cross-device sync.
- **Learning room data.** The current screen uses a bundled demo video and outline, and fetches the course title and instructor name from the API. Completing a lesson updates the local outline and attempts to record completion through the API. The Resources tab currently renders an empty list.

## Architecture

| Path | Responsibility |
| --- | --- |
| [src/App.jsx](src/App.jsx) | React Router routes and role-aware navigation. |
| [src/context/AuthContext.jsx](src/context/AuthContext.jsx) | Reads JWT claims, stores the token in browser storage, and tracks expiry. |
| [src/api/api.js](src/api/api.js) | Shared Axios client with the configured base URL and bearer-token interceptor. Some screens, including lesson chat, use Fetch directly. |
| [src/components/LearningRoom](src/components/LearningRoom) | Video, lesson navigation, progress, chat, and the notes scratchpad. |
| [src/components](src/components) | Authentication, catalog, profile, and role dashboards. |

The app uses React 19, Vite, React Router, Axios, Tailwind CSS, and CSS modules.

## Run locally

Use Node.js 20.19+ on the 20.x line or Node.js 22.12+, with npm. Install the locked dependencies and start Vite from the repository root.

```sh
npm ci
npm run dev
```

Open `http://localhost:5173/`. The checked-in development configuration points `VITE_API_URL` to `https://localhost:7115`. If you follow the backend README's HTTP launch command, create a local `.env.local` with the following value and restart Vite.

```dotenv
VITE_API_URL=http://localhost:5278
```

Use the API origin without an `/api` suffix. For an authenticated workflow, start the backend and sign in with a real account in its database. See the backend README for database and service configuration.

```sh
npm run build   # Write the production bundle to dist/
npm run preview # Serve the built bundle locally
npm run lint    # Run ESLint
```

Vite uses the checked-in `.env.production` when building for production.
