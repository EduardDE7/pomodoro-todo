import { useDroppable } from '@dnd-kit/core';
import { Task } from '@/components';

export const TodoArea = ({
  tasks,
  onToggleCompleted,
  onDeleteTask,
  onUpdateTask,
  isActive,
  setFocusTask,
  openAddTaskModal,
  timerState,
  taskTimes,
}) => {
  const { setNodeRef } = useDroppable({
    id: 'todo-area',
  });

  return (
    <div className="area mb-12">
      <div className="area__header flex items-center justify-between mb-6">
        <h3 className="area__title text-lg">Todo:</h3>
        <button
          onClick={openAddTaskModal}
          className="area__btn btn btn-sm btn-outline btn-info"
        >
          Add task
        </button>
      </div>

      <div
        ref={setNodeRef}
        className={`area__container py-4 px-2 rounded-lg ${
          isActive ? 'border-2 border-gray-500' : ''
        }`}
      >
        {tasks.length > 0 ? (
          <ul className="area__task-list flex flex-col gap-3">
            {tasks.map((task) => (
              <Task
                key={task.id}
                task={task}
                toggleCompleted={onToggleCompleted}
                deleteTask={onDeleteTask}
                updateTask={onUpdateTask}
                setFocusTask={setFocusTask}
                totalTime={taskTimes[task.id] || 0}
                actualTime={
                  task.id === timerState.currentTaskId &&
                  !timerState.isPaused &&
                  timerState.startedAt
                    ? taskTimes[task.id] || 0
                    : null
                }
                isFocused={false}
              />
            ))}
          </ul>
        ) : (
          <p className="area__empty text-gray-500">No tasks</p>
        )}
      </div>
    </div>
  );
};
