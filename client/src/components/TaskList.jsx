import TaskCard from './TaskCard';

function TaskList({ tasks, onDeleteRequest, deletingId = null }) {
  return (
    <div className="task-list" role="list">
      {tasks.map((task) => (
        <div key={task._id} role="listitem">
          <TaskCard
            task={task}
            onDeleteRequest={onDeleteRequest}
            deleting={deletingId === task._id}
          />
        </div>
      ))}
    </div>
  );
}

export default TaskList;
