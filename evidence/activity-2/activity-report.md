# Activity 2: Frontend Validation Review

- **Tool:** CodeZero
- **Objective:** Review frontend form validation in `TaskForm` to verify input constraints and alignment with the backend API.
- **Prompt:** Review `client/src/components/TaskForm.jsx` for validation gaps, particularly around optional due date handling.
- **Findings:** The frontend allows selecting and submitting past due dates. The `<input type="date">` control (`client/src/components/TaskForm.jsx`, lines 219–229) has no `min` attribute, and `validate()` (lines 61–68) checks only `validity.badInput` and `Number.isNaN(parsed.getTime())`.
- **Recommendation:** Flagged for review — confirm whether the date input should restrict past dates on the client side.
- **Independent Verification (Antigravity):** Inspected `client/src/components/TaskForm.jsx` (lines 61–68 and 219–229). Confirmed the finding is accurate, and determined it is **not a bug** because it intentionally matches the backend contract so users can view, edit, and complete overdue tasks without client-side blocking.
- **Final Decision:** Retain existing behaviour for backend consistency and overdue task support.
- **Files Modified:** None (review activity only).
- **Evidence Screenshot:** ![CodeZero Activity 2 – Frontend validation review](../../screenshots/evidence2.png) ([`screenshots/evidence2.png`](../../screenshots/evidence2.png))
