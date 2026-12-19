# TaskFlow

A MERN stack Task Management System built assignment.

---

## 1. Project Overview and Objectives

TaskFlow is a straightforward, maintainable task management web application designed around clean frontend/backend separation, RESTful API design, input validation, and MongoDB Atlas persistence.

**Core objectives:**
- Provide full CRUD task management (`Create`, `Read`, `Update`, `Delete`) backed by MongoDB Atlas.
- Support task status tracking (`Pending`, `In Progress`, `Completed`), priority levels (`Low`, `Medium`, `High`), and optional due dates.
- Enable combined title search and status filtering.
- Deliver a restrained, practical, responsive React UI with clear loading, empty, error, and confirmation states.

---

## 2. Features and Technology Stack

### Features
- **Create tasks** with title (required, max 120 chars), optional description (max 1000 chars), status, priority, and optional due date.
- **List and scan tasks** sorted newest first in a compact dashboard layout.
- **Search and filter together** by case-insensitive task title (regex-escaped on the server) and status.
- **View and edit tasks** on a dedicated task details page showing status/priority labels and timestamps (`createdAt`, `updatedAt`).
- **Delete with confirmation** using a native modal `<dialog>` (`Cancel` focused by default, `Esc` support) on both the dashboard and details views.
- **Robust UI states:** loading indicators, empty and filtered-empty states, retryable error states, dismissible status banners, double-submit prevention, and form input preservation on failed saves.
- **No out-of-scope features:** intentionally excludes authentication, AI features, chat, notifications, and payments.

### Technology Stack
| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 6, React Router 7, Axios, vanilla CSS |
| Backend | Node.js (v22), Express 4, CORS, dotenv |
| Database | MongoDB Atlas, Mongoose 8 |
| Tooling | PowerShell, Postman / HTTP QA scripts, CodeZero, Antigravity |

---

## 3. Folder Structure and Architecture

```text
placement_TaskFlow/
├── client/                      # React + Vite frontend (port 5173)
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── TaskForm.jsx
│   │   │   └── TaskList.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   └── TaskDetails.jsx
│   │   ├── services/
│   │   │   └── taskService.js   # Axios API client
│   │   ├── utils/
│   │   │   ├── date.js          # UTC due date & local timestamp formatting
│   │   │   └── taskLabels.js    # Shared status/priority label classes
│   │   ├── App.jsx              # Routing (/, /tasks/:id, *)
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                      # Node.js + Express backend (port 5000)
│   ├── config/
│   │   └── db.js                # Mongoose connection (fails closed without credentials)
│   ├── controllers/
│   │   └── taskController.js    # CRUD, search/filter, input validation
│   ├── middleware/
│   │   └── errorMiddleware.js   # 404 & centralized error handler
│   ├── models/
│   │   └── Task.js              # Mongoose Task schema & enums
│   ├── routes/
│   │   └── taskRoutes.js        # /api/tasks router
│   ├── .env.example             # Safe placeholder template
│   ├── package.json
│   └── server.js                # Express app entry point
├── evidence/
│   ├── activity-1/activity-report.md
│   ├── activity-2/activity-report.md
│   └── activity-3/activity-report.md
├── screenshots/
│   ├── Screenshot1.png          # Dashboard empty state
│   ├── Screenshot2.png          # Add task form
│   ├── Screenshot3.png          # Dashboard after task creation
│   ├── Screenshot4.png          # Task details and edit view
│   ├── Screenshot5.png          # Search by title
│   ├── Screenshot6.png          # Dashboard with multiple tasks
│   ├── evidence1.png            # CodeZero Activity 1 screenshot
│   ├── evidence2.png            # CodeZero Activity 2 screenshot
│   └── evidence3.png            # CodeZero Activity 3 screenshot
├── .gitignore
└── README.md
```

**Architecture highlights:**
- Clear separation between `routes/`, `controllers/`, `models/`, `config/`, and `middleware/` on the backend.
- Express starts listening **only after** MongoDB Atlas connects successfully; missing/placeholder `MONGO_URI` or connection failures exit with code `1` without printing credentials.
- Frontend communicates exclusively through `client/src/services/taskService.js` (Axios instance with timeout, `AbortSignal` support, and centralized error extraction).

---

## 4. API Endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Description | Success | Common Errors |
| --- | --- | --- | --- | --- |
| `GET` | `/` | API health check | `200` | — |
| `POST` | `/api/tasks` | Create a new task | `201` | `400` invalid input / malformed JSON |
| `GET` | `/api/tasks` | List tasks (optional `?search=<title>&status=<status>`) | `200` | `400` invalid `search` or `status` param |
| `GET` | `/api/tasks/:id` | Retrieve a single task | `200` | `400` invalid ObjectId, `404` not found |
| `PUT` | `/api/tasks/:id` | Update a task (one or more fields) | `200` | `400` invalid input/ID/empty body, `404` not found |
| `DELETE` | `/api/tasks/:id` | Delete a task | `200` | `400` invalid ObjectId, `404` not found |

### Task Schema
| Field | Type | Rules |
| --- | --- | --- |
| `title` | String | Required, trimmed, 1–120 characters |
| `description` | String | Optional, trimmed, max 1000 characters, default `""` |
| `status` | String | Enum: `Pending`, `In Progress`, `Completed` (default `Pending`) |
| `priority` | String | Enum: `Low`, `Medium`, `High` (default `Medium`) |
| `dueDate` | Date \| null | Optional valid date, default `null` |
| `createdAt` / `updatedAt` | Date | Managed automatically via Mongoose `timestamps: true` |

Error responses use a consistent JSON format (`{"message": "..."}`) without leaking stack traces or filesystem paths.

---

## 5. Local Installation and Environment Setup

### Prerequisites
- Node.js 22+ (tested on `v22.18.0`) and npm (`10.9.3`)
- A MongoDB Atlas cluster with your IP address allowed under **Network Access**

> **Windows PowerShell note:** If `npm.ps1` is blocked by execution policy, use `npm.cmd` instead of `npm`.

### Backend Setup (`server/`)
1. Copy `server/.env.example` to `server/.env`:
   ```powershell
   Copy-Item server\.env.example server\.env
   ```
2. Open `server/.env` and replace `<db_password>` with your MongoDB Atlas database user password:
   ```env
   PORT=5000
   CLIENT_URL=http://localhost:5173
   MONGO_URI=mongodb+srv://<username>:<db_password>@<cluster-host>/taskflow?retryWrites=true&w=majority
   ```
   `server/.env` is excluded in `.gitignore`.
3. Install dependencies and run:
   ```powershell
   cd server
   npm.cmd install
   npm.cmd run dev
   ```

### Frontend Setup (`client/`)
1. Install dependencies and start Vite:
   ```powershell
   cd client
   npm.cmd install
   npm.cmd run dev
   ```
2. Open `http://localhost:5173` in your browser.
   Optionally set `VITE_API_URL` in `client/.env` to point to a different backend URL (defaults to `http://localhost:5000/api`).

### Production Frontend Build
```powershell
cd client
npm.cmd run build
npm.cmd run preview
```

---

## 6. Testing and Validation Results

- **Backend syntax checks (`node --check`):** Passed on all 6 backend `.js` files.
- **Frontend production build (`npm.cmd run build`):** Passed (`108` modules bundled into `client/dist/` in `1.02s`; `index.html` 0.42 kB, CSS 9.10 kB, JS 260.43 kB).
- **Phase 4 automated live Atlas QA suite:** **34/34 checks passed**, covering:
  - CORS preflight (`OPTIONS /api/tasks` → `204` for `http://localhost:5173`)
  - CRUD operations (`POST` `201`, `GET` `200`, `GET/:id` `200`, `PUT/:id` `200`, `DELETE/:id` `200`)
  - Combined `search` + `status` filtering, regex special-character escaping, and empty match results
  - Validation rejections (`400`) for empty/whitespace title, non-string `description`, max lengths (`>120` / `>1000`), invalid `status`/`priority`/`dueDate`, malformed JSON, array query params (`search[]`, `status[]`), empty update bodies, and invalid ObjectIds
  - Not-found handling (`404`) for missing task IDs and unknown routes
  - Clean error responses with zero stack trace or credential leakage
  - Temporary test records (`__PHASE4_QA__`) deleted and verified `0` remain in Atlas
- **Manual browser verification status:** Automated live Chrome interaction checks could not run in this environment because Chrome remote debugging (`DevToolsActivePort`) was unavailable. Visual layout, modal dialog focus/dismissal, and mobile responsiveness should be checked manually in a browser.

---

## 7. Screenshots

### CodeZero Review Evidence (Captured)
- **Activity 1 — Backend Validation Review:** [`screenshots/evidence1.png`](./screenshots/evidence1.png)
- **Activity 2 — Frontend Validation Review:** [`screenshots/evidence2.png`](./screenshots/evidence2.png)
- **Activity 3 — Error Handling Review:** [`screenshots/evidence3.png`](./screenshots/evidence3.png)

### Application UI Screenshots

#### Dashboard — Empty State
![TaskFlow dashboard empty state showing 0 tasks, search and status filter controls, and Add task button](./screenshots/Screenshot1.png)

*Initial dashboard view with `0 tasks`, search/status filter toolbar, and the empty-state prompt.*

#### Add Task Form
![TaskFlow Add task form with labeled Title, Description, Status, Priority, and Due date fields](./screenshots/Screenshot2.png)

*Expanded **Add task** form showing required title indicator and fields for description, status, priority, and optional due date.*

#### Task Created Confirmation & Task Row
![TaskFlow dashboard showing the Task created banner and newly added task row with Pending and Medium labels](./screenshots/Screenshot3.png)

*Dashboard after creating a task, displaying the dismissible `"Task created."` banner, status/priority labels, and **Edit** / **Delete** actions.*

#### Task Details & Edit View
![TaskFlow task details page showing metadata bar, edit form, and Delete task action](./screenshots/Screenshot4.png)

*Dedicated task details route (`/tasks/:id`) displaying due date, created/updated timestamps, the inline edit form, and **Delete task**.*

#### Search by Title
![TaskFlow dashboard with a title search query entered alongside the Status filter dropdown](./screenshots/Screenshot5.png)

*Dashboard search bar with a title query entered alongside the **Status** filter dropdown (`All statuses`).*

#### Dashboard — Multiple Tasks
![TaskFlow dashboard listing two tasks with In Progress/Low and Pending/Medium labels](./screenshots/Screenshot6.png)

*Dashboard displaying multiple tasks (`2 tasks`) with distinct status and priority labels (`In Progress`/`Low` and `Pending`/`Medium`).*

---

## 8. AI-Assisted Development Experience

TaskFlow was built iteratively across phased checkpoints using **Antigravity** for scaffolding, implementation, QA automation, and verification, alongside **CodeZero** for independent code reviews.

**Key lessons learned:**
- **Phased verification catches real issues early:** Live Atlas testing surfaced an IP whitelist block, transient IPv6 NAT64 timeouts, and subtle edge cases (like array query parameters and `badInput` date states) before final polish.
- **Always verify automated review findings:** CodeZero raised three findings; independent code inspection confirmed which behaviours were intentional design choices and caught a false positive on malformed JSON handling, avoiding unnecessary code changes.
- **Keep secrets out of example templates:** During Phase 4 auditing, a real password was caught in `server/.env.example` and immediately replaced with `<db_password>`.

---

## 9. CodeZero Activities and Evidence

All three CodeZero activities were **review-only** (no application code modifications). Each finding was independently verified using **Antigravity**.

| Activity | Focus | Finding | Independent Verification & Decision | Report & Screenshot |
| --- | --- | --- | --- | --- |
| Activity 1 | Backend validation review | Past due dates accepted | Confirmed; **retain behaviour** to support overdue tasks | [Report](./evidence/activity-1/activity-report.md) · [Screenshot](./screenshots/evidence1.png) |
| Activity 2 | Frontend validation review | Past due dates allowed in form | Confirmed; **retain behaviour** for backend consistency | [Report](./evidence/activity-2/activity-report.md) · [Screenshot](./screenshots/evidence2.png) |
| Activity 3 | Error handling review | Suspected malformed JSON handling issue | Refuted; existing middleware correctly returns HTTP `400` (`Invalid JSON payload`). **No code change required** | [Report](./evidence/activity-3/activity-report.md) · [Screenshot](./screenshots/evidence3.png) |

---

## 10. Future Improvements

- Add screenshots for the delete confirmation modal and mobile (`~375px`) layout in `screenshots/`.
- Add automated frontend component tests (e.g., Vitest + React Testing Library) and backend integration tests.
- Add sorting options (by due date or priority) and pagination if task volume grows.
- Investigate optional IPv4 preference if intermittent Atlas IPv6 NAT64 timeouts recur on the host network.
- Rotate the MongoDB Atlas database user password before pushing to a remote repository.
