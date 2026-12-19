import { useEffect, useId, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import TaskForm from '../components/TaskForm';
import {
  deleteTask,
  getApiErrorMessage,
  getTaskById,
  updateTask,
} from '../services/taskService';
import { formatDateTime, formatDueDate } from '../utils/date';
import { getPriorityClass, getStatusClass } from '../utils/taskLabels';

function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [canRetryLoad, setCanRetryLoad] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [actionError, setActionError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const editHeadingId = useId();

  useEffect(() => {
    const controller = new AbortController();

    const loadTask = async () => {
      setLoading(true);
      setLoadError('');
      setCanRetryLoad(false);
      setActionError('');
      setStatusMessage('');

      try {
        const data = await getTaskById(id, controller.signal);
        setTask(data);
      } catch (err) {
        if (err?.code === 'ERR_CANCELED') return;
        const status = err?.response?.status;
        setTask(null);
        setCanRetryLoad(status !== 400 && status !== 404);
        setLoadError(
          getApiErrorMessage(err, 'Unable to load task details.')
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadTask();
    return () => controller.abort();
  }, [id, reloadKey]);

  const handleUpdate = async (updatedData) => {
    setActionError('');
    setStatusMessage('');

    try {
      const updated = await updateTask(id, updatedData);
      setTask(updated);
      setStatusMessage('Task updated.');
      return true;
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to update task.'));
      return false;
    }
  };

  const handleConfirmDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    setActionError('');

    try {
      await deleteTask(id);
      setConfirmOpen(false);
      navigate('/', { replace: true });
    } catch (err) {
      setConfirmOpen(false);
      setActionError(getApiErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="page">
      <div className="back-link-row">
        <Link to="/" className="back-link">
          &larr; Back to tasks
        </Link>
      </div>

      {loading && (
        <div className="surface state-box" role="status">
          Loading task details...
        </div>
      )}

      {!loading && loadError && (
        <div className="surface state-box state-error" role="alert">
          <p>{loadError}</p>
          <div className="state-actions">
            {canRetryLoad && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setReloadKey((k) => k + 1)}
              >
                Retry
              </button>
            )}
            <Link to="/" className="btn btn-secondary btn-sm">
              Return to dashboard
            </Link>
          </div>
        </div>
      )}

      {!loading && !loadError && task && (
        <>
          <div className="page-header">
            <div>
              <h1 className="page-title">{task.title}</h1>
              <div className="detail-labels">
                <span className={getStatusClass(task.status)}>{task.status}</span>
                <span className={getPriorityClass(task.priority)}>
                  {task.priority} priority
                </span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-ghost-danger"
              disabled={deleting}
              onClick={() => {
                setActionError('');
                setConfirmOpen(true);
              }}
            >
              Delete task
            </button>
          </div>

          <dl className="surface detail-meta">
            <div>
              <dt>Due date</dt>
              <dd>{formatDueDate(task.dueDate)}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{formatDateTime(task.createdAt)}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{formatDateTime(task.updatedAt)}</dd>
            </div>
          </dl>

          {statusMessage && (
            <div className="banner banner-success banner-row" role="status">
              <span>{statusMessage}</span>
              <button
                type="button"
                className="banner-dismiss"
                aria-label="Dismiss message"
                onClick={() => setStatusMessage('')}
              >
                &times;
              </button>
            </div>
          )}

          {actionError && (
            <div className="banner banner-error banner-row" role="alert">
              <span>{actionError}</span>
              <button
                type="button"
                className="banner-dismiss"
                aria-label="Dismiss error"
                onClick={() => setActionError('')}
              >
                &times;
              </button>
            </div>
          )}

          <section className="surface form-surface" aria-labelledby={editHeadingId}>
            <h2 id={editHeadingId} className="section-title">
              Edit task
            </h2>
            <TaskForm
              key={task._id}
              initialData={task}
              formLabelId={editHeadingId}
              submitLabel="Save changes"
              submittingLabel="Saving..."
              onSubmit={handleUpdate}
            />
          </section>

          <ConfirmDialog
            open={confirmOpen}
            title="Delete this task?"
            message={`“${task.title}” will be permanently removed.`}
            confirmLabel="Delete task"
            busy={deleting}
            onCancel={() => {
              if (!deleting) setConfirmOpen(false);
            }}
            onConfirm={handleConfirmDelete}
          />
        </>
      )}
    </section>
  );
}

export default TaskDetails;
