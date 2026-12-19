# Activity 1: Backend Validation Review

- **Tool:** CodeZero
- **Objective:** Review backend `dueDate` validation logic for `POST /api/tasks` and `PUT /api/tasks/:id` to identify missing constraints or edge cases.
- **Prompt:** Review TaskFlow backend validation (`server/controllers/taskController.js` and `server/models/Task.js`) for issues in task creation and update handling.
- **Findings:** Past due dates are accepted by the backend. Neither `parseOptionalDueDate` (`server/controllers/taskController.js`, lines 17–37) nor `taskSchema.dueDate` (`server/models/Task.js`, lines 37–40) restricts dates to today or later; both only verify that a non-empty value parses as a valid date.
- **Recommendation:** Flagged for review — consider whether past due dates should be rejected or explicitly allowed by business rules.
- **Independent Verification (Antigravity):** Inspected `server/controllers/taskController.js` (lines 17–37) and `server/models/Task.js` (lines 37–40). Confirmed the finding is accurate, but determined it is **not a bug** because the requirements only specify an optional valid due date, and blocking past dates unconditionally would prevent editing existing overdue tasks (for example, marking an overdue task as `Completed`).
- **Final Decision:** Retain existing behaviour to support overdue tasks.
- **Files Modified:** None (review activity only).
- **Evidence Screenshot:** ![CodeZero Activity 1 – Backend validation review](../../screenshots/evidence1.png) ([`screenshots/evidence1.png`](../../screenshots/evidence1.png))
