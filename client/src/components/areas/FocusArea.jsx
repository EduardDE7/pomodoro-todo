import { useDroppable } from '@dnd-kit/core';
import { Task } from '@/components';

export const FocusArea = ({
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
    id: 'focus-area',
  });

  return (
    <div className="area mb-12">
      <h3 className="area__title text-lg mb-6 text-cyan-500">Focus on:</h3>
      <div
        ref={setNodeRef}
        className={`area__container border-2 rounded-lg py-4 px-2 min-h-[100px] bg-cyan-500/5 ${
          isActive ? 'border-cyan-500' : 'border-cyan-500/45'
        }`}
      >
        {tasks.length > 0 ? (
          <ul className="area__task-list flex flex-col gap-3">
            {tasks.map((task) => (
              <Task
                key={task.id}
                task={task}
                toggleCompleted={() => onToggleCompleted(task.id)}
                deleteTask={() => onDeleteTask(task.id)}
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
                isFocused={true}
              />
            ))}
          </ul>
        ) : (
          <p className="area__empty-message text-gray-500">
            Drag tasks here to focus on them
          </p>
        )}
      </div>
    </div>
  );
};
