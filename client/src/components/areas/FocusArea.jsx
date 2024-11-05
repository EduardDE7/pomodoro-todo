import { useDroppable } from '@dnd-kit/core';
import { Task } from '@/components/Task';

export const FocusArea = ({
  tasks,
  onToggleCompleted,
  onDeleteTask,
  onUpdateTask,
  isActive,
  setFocusTask,
}) => {
  const { setNodeRef } = useDroppable({
    id: 'focus-area',
  });

  return (
    <div
      ref={setNodeRef}
      className={`todo__focus border-2 rounded-lg p-4 mb-6 min-h-[100px] bg-cyan-500/5 ${
        isActive ? 'border-cyan-500' : 'border-cyan-500/45'
      }`}
    >
      <h3 className="todo__focus-title text-lg mb-4 text-cyan-500">
        Focus on:
      </h3>
      {tasks.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {tasks.map((task) => (
            <Task
              key={task.id}
              task={task}
              toggleCompleted={() => onToggleCompleted(task.id)}
              deleteTask={() => onDeleteTask(task.id)}
              updateTask={onUpdateTask}
              setFocusTask={setFocusTask}
            />
          ))}
        </ul>
      ) : (
        <p className="text-gray-500">Drag tasks here to focus on them</p>
      )}
    </div>
  );
};
