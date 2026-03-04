import { useDroppable } from '@dnd-kit/core';
import { Task } from '@/components';

export const CompletedArea = ({
  tasks,
  onToggleCompleted,
  onDeleteTask,
  onUpdateTask,
  isActive,
  setFocusTask,
  timerState,
  taskTimes,
}) => {
  const { setNodeRef } = useDroppable({
    id: 'completed-area',
  });

  return (
    <div className="area">
      <h3 className="area__title text-lg mb-6">Completed:</h3>
      <div
        ref={setNodeRef}
        className={`area__container py-4 px-2 rounded-lg ${
          isActive ? 'border-2 border-green-500' : ''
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
          <p className="area__empty text-gray-500">No completed tasks</p>
        )}
      </div>
    </div>
  );
};
