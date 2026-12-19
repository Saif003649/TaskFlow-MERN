import { useCallback, useEffect, useId, useRef, useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';
import {
  createTask,
  deleteTask,
  getApiErrorMessage,
  getTasks,
} from '../services/taskService';

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const requestIdRef = useRef(0);
  const createHeadingId = useId();
  const searchInputId = useId();
  const statusSelectId = useId();

  const fetchTasks = useCallback(async (searchValue, statusValue, signal) => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setLoadError('');

    try {
      const params = {};
      if (searchValue.trim()) params.search = searchValue.trim();
      if (statusValue !== 'All') params.status = statusValue;

      const data = await getTasks(params, signal);
      if (requestId === requestIdRef.current) {
        setTasks(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      if (err?.code === 'ERR_CANCELED') return;
      if (requestId === requestIdRef.current) {
        setLoadError(
          getApiErrorMessage(err, 'Unable to load tasks. Please try again.')
        );
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchTasks(appliedSearch, statusFilter, controller.signal);
    return () => controller.abort();
  }, [appliedSearch, statusFilter, fetchTasks]);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchInput(value);
    if (value === '' && appliedSearch !== '') {
      setAppliedSearch('');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed === appliedSearch) {
      fetchTasks(trimmed, statusFilter);
    } else {
      setAppliedSearch(trimmed);
    }
  };

  const handleStatusChange = (e) => {
    setStatusFilter(e.target.value);
    setAppliedSearch(searchInput.trim());
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setAppliedSearch('');
    setStatusFilter('All');
  };

  const handleCreateTask = async (taskData) => {
    setActionError('');
    setStatusMessage('');

    try {
      const created = await createTask(taskData);
      const hiddenBySearch =
        appliedSearch &&
        !created.title?.toLowerCase().includes(appliedSearch.toLowerCase());
      const hiddenByStatus =
        statusFilter !== 'All' && created.status !== statusFilter;

      setStatusMessage(
        hiddenBySearch || hiddenByStatus
          ? 'Task created. It is hidden by your current search or status filter.'
          : 'Task created.'
      );
      setShowCreateForm(false);
      await fetchTasks(appliedSearch, statusFilter);
      return true;
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to create task.'));
      return false;
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete || deletingId) return;

    const targetId = taskToDelete._id;
    setDeletingId(targetId);
    setActionError('');
    setStatusMessage('');

    try {
      await deleteTask(targetId);
      setTaskToDelete(null);
      setStatusMessage('Task deleted.');
      await fetchTasks(appliedSearch, statusFilter);
    } catch (err) {
      setTaskToDelete(null);
      setActionError(getApiErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setDeletingId(null);
    }
  };

  const hasActiveFilters = Boolean(appliedSearch) || statusFilter !== 'All';
  const taskCountLabel = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="page-subtitle">
            {loading ? 'Loading...' : taskCountLabel}
            {hasActiveFilters && !loading ? ' matching current filters' : ''}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          aria-expanded={showCreateForm}
          onClick={() => {
            setActionError('');
            setStatusMessage('');
            setShowCreateForm((prev) => !prev);
          }}
        >
          {showCreateForm ? 'Close form' : 'Add task'}
        </button>
      </div>

      {statusMessage && (
        <div className="banner banner-success banner-row" role="status">
          <span>{statusMessage}</span>
          <div className="banner-actions">
            {hasActiveFilters && statusMessage.includes('hidden by') && (
              <button
                type="button"
                className="btn-inline-link"
                onClick={() => {
                  setStatusMessage('');
                  handleClearFilters();
                }}
              >
                Clear filters
              </button>
            )}
            <button
              type="button"
              className="banner-dismiss"
              aria-label="Dismiss message"
              onClick={() => setStatusMessage('')}
            >
              &times;
            </button>
          </div>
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

      {showCreateForm && (
        <section className="surface form-surface" aria-labelledby={createHeadingId}>
          <h2 id={createHeadingId} className="section-title">
            Add task
          </h2>
          <TaskForm
            formLabelId={createHeadingId}
            submitLabel="Create task"
            submittingLabel="Creating..."
            onSubmit={handleCreateTask}
            onCancel={() => {
              setActionError('');
              setShowCreateForm(false);
            }}
          />
        </section>
      )}

      <section className="surface" aria-label="Task list and filters">
        <search>
          <form className="toolbar" onSubmit={handleSearchSubmit}>
            <div className="toolbar-field toolbar-search">
              <label htmlFor={searchInputId}>Search by title</label>
              <input
                id={searchInputId}
                name="search"
                type="search"
                value={searchInput}
                onChange={handleSearchChange}
                placeholder="Search tasks..."
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck="false"
              />
            </div>

            <div className="toolbar-field toolbar-status">
              <label htmlFor={statusSelectId}>Status</label>
              <select
                id={statusSelectId}
                name="status"
                value={statusFilter}
                onChange={handleStatusChange}
              >
                <option value="All">All statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div className="toolbar-actions">
              <button type="submit" className="btn btn-secondary">
                Search
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="btn btn-link"
                  onClick={handleClearFilters}
                >
                  Clear
                </button>
              )}
            </div>
          </form>
        </search>

        {loadError && (
          <div className="state-box state-error" role="alert">
            <p>{loadError}</p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fetchTasks(appliedSearch, statusFilter)}
            >
              Retry
            </button>
          </div>
        )}

        {!loadError && loading && (
          <div className="state-box" role="status">
            Loading tasks...
          </div>
        )}

        {!loadError && !loading && tasks.length === 0 && (
          <div className="state-box">
            <p className="empty-title">
              {hasActiveFilters ? 'No tasks match your search or filter.' : 'No tasks yet.'}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleClearFilters}
              >
                Clear filters
              </button>
            ) : (
              !showCreateForm && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setShowCreateForm(true)}
                >
                  Add task
                </button>
              )
            )}
          </div>
        )}

        {!loadError && !loading && tasks.length > 0 && (
          <TaskList
            tasks={tasks}
            deletingId={deletingId}
            onDeleteRequest={(task) => {
              setActionError('');
              setTaskToDelete(task);
            }}
          />
        )}
      </section>

      <ConfirmDialog
        open={Boolean(taskToDelete)}
        title="Delete this task?"
        message={
          taskToDelete
            ? `“${taskToDelete.title}” will be permanently removed.`
            : ''
        }
        confirmLabel="Delete task"
        busy={Boolean(deletingId)}
        onCancel={() => {
          if (!deletingId) setTaskToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}

export default Dashboard;
