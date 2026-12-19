import { useId, useRef, useState } from 'react';

const TITLE_MAX = 120;
const DESCRIPTION_MAX = 1000;

const INITIAL_FORM_STATE = {
  title: '',
  description: '',
  status: 'Pending',
  priority: 'Medium',
  dueDate: '',
};

const toFormState = (data) => ({
  title: data?.title || INITIAL_FORM_STATE.title,
  description: data?.description || INITIAL_FORM_STATE.description,
  status: data?.status || INITIAL_FORM_STATE.status,
  priority: data?.priority || INITIAL_FORM_STATE.priority,
  dueDate: data?.dueDate ? data.dueDate.slice(0, 10) : '',
});

function TaskForm({
  initialData = null,
  onSubmit,
  onCancel = null,
  submitLabel = 'Save task',
  submittingLabel = 'Saving...',
  formLabelId = undefined,
}) {
  const [formData, setFormData] = useState(() => toFormState(initialData));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const titleInputRef = useRef(null);
  const dueDateInputRef = useRef(null);

  const idPrefix = useId();
  const titleId = `${idPrefix}-title`;
  const titleErrorId = `${idPrefix}-title-error`;
  const descId = `${idPrefix}-description`;
  const descErrorId = `${idPrefix}-description-error`;
  const statusId = `${idPrefix}-status`;
  const priorityId = `${idPrefix}-priority`;
  const dueDateId = `${idPrefix}-due-date`;
  const dueDateErrorId = `${idPrefix}-due-date-error`;

  const validate = (data) => {
    const errors = {};
    const trimmedTitle = data.title.trim();

    if (!trimmedTitle) {
      errors.title = 'Task title is required.';
    } else if (trimmedTitle.length > TITLE_MAX) {
      errors.title = `Title cannot exceed ${TITLE_MAX} characters.`;
    }

    if (data.description.length > DESCRIPTION_MAX) {
      errors.description = `Description cannot exceed ${DESCRIPTION_MAX} characters.`;
    }

    if (dueDateInputRef.current?.validity?.badInput) {
      errors.dueDate = 'Please enter a valid date.';
    } else if (data.dueDate) {
      const parsed = new Date(data.dueDate);
      if (Number.isNaN(parsed.getTime())) {
        errors.dueDate = 'Please enter a valid date.';
      }
    }

    return errors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = { ...formData, [name]: value };
    setFormData(next);

    if (fieldErrors[name]) {
      const nextErrors = validate(next);
      setFieldErrors((prev) => ({ ...prev, [name]: nextErrors[name] }));
    }
  };

  const handleTitleBlur = () => {
    if (formData.title === '' && !fieldErrors.title) return;
    const nextErrors = validate(formData);
    setFieldErrors((prev) => ({ ...prev, title: nextErrors.title }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current) return;

    const errors = validate(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      if (errors.title) titleInputRef.current?.focus();
      else if (errors.dueDate) dueDateInputRef.current?.focus();
      return;
    }

    setFieldErrors({});
    submitLockRef.current = true;
    setSubmitting(true);

    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        status: formData.status,
        priority: formData.priority,
        dueDate: formData.dueDate || null,
      };
      const result = await onSubmit(payload);

      // Reset on create success; keep trimmed values on edit success.
      if (result !== false) {
        if (!initialData) {
          setFormData(INITIAL_FORM_STATE);
        } else {
          setFormData(toFormState(payload));
        }
      }
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <form
      className="task-form"
      aria-labelledby={formLabelId}
      onSubmit={handleSubmit}
      noValidate
    >
      <p className="form-hint">Fields marked * are required.</p>

      <div className="form-group">
        <label htmlFor={titleId}>
          Title <span aria-hidden="true">*</span>
        </label>
        <input
          ref={titleInputRef}
          id={titleId}
          name="title"
          type="text"
          maxLength={TITLE_MAX}
          value={formData.title}
          onChange={handleChange}
          onBlur={handleTitleBlur}
          placeholder="e.g., Prepare sprint review notes"
          required
          disabled={submitting}
          aria-invalid={Boolean(fieldErrors.title)}
          aria-describedby={fieldErrors.title ? titleErrorId : undefined}
        />
        {fieldErrors.title && (
          <p id={titleErrorId} className="field-error" role="alert">
            {fieldErrors.title}
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor={descId}>Description</label>
        <textarea
          id={descId}
          name="description"
          rows="3"
          maxLength={DESCRIPTION_MAX}
          value={formData.description}
          onChange={handleChange}
          placeholder="Optional details or acceptance notes"
          disabled={submitting}
          aria-invalid={Boolean(fieldErrors.description)}
          aria-describedby={fieldErrors.description ? descErrorId : undefined}
        />
        {fieldErrors.description && (
          <p id={descErrorId} className="field-error" role="alert">
            {fieldErrors.description}
          </p>
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor={statusId}>Status</label>
          <select
            id={statusId}
            name="status"
            value={formData.status}
            onChange={handleChange}
            disabled={submitting}
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor={priorityId}>Priority</label>
          <select
            id={priorityId}
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            disabled={submitting}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor={dueDateId}>Due date</label>
          <input
            ref={dueDateInputRef}
            id={dueDateId}
            name="dueDate"
            type="date"
            value={formData.dueDate}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(fieldErrors.dueDate)}
            aria-describedby={fieldErrors.dueDate ? dueDateErrorId : undefined}
          />
          {fieldErrors.dueDate && (
            <p id={dueDateErrorId} className="field-error" role="alert">
              {fieldErrors.dueDate}
            </p>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? submittingLabel : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            disabled={submitting}
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default TaskForm;
