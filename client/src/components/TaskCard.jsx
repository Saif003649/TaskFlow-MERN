import { Link } from 'react-router-dom';
import { formatDueDate } from '../utils/date';
import { getPriorityClass, getStatusClass } from '../utils/taskLabels';

function TaskCard({ task, onDeleteRequest, deleting = false }) {
  const dueText = formatDueDate(task.dueDate);

  return (
    <article className="task-row">
      <div className="task-row-main">
        <div className="task-row-title-line">
          <h3 className="task-row-title">
            <Link to={`/tasks/${task._id}`}>{task.title}</Link>
          </h3>
          <span className={getStatusClass(task.status)}>{task.status}</span>
          <span className={getPriorityClass(task.priority)}>{task.priority}</span>
        </div>

        {task.description && (
          <p className="task-row-description">{task.description}</p>
        )}

        <p className="task-row-meta">Due: {dueText}</p>
      </div>

      <div className="task-row-actions">
        <Link to={`/tasks/${task._id}`} className="btn btn-secondary btn-sm">
          Edit
        </Link>
        {onDeleteRequest && (
          <button
            type="button"
            className="btn btn-ghost-danger btn-sm"
            disabled={deleting}
            onClick={() => onDeleteRequest(task)}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        )}
      </div>
    </article>
  );
}

export default TaskCard;
