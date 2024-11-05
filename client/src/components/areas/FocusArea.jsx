import { useDroppable } from '@dnd-kit/core';
import { Task } from '@/components/Task';

export const FocusArea = ({ tasks, onToggleCompleted, onDeleteTask }) => {
  const { setNodeRef } = useDroppable({
    id: 'focus-area',
  });

  return (
    <>
      <div
        ref={setNodeRef}
        className="todo__focus border-2 bg-cyan-500/10 rounded-lg p-4 border-cyan-500 mb-6 min-h-[100px]"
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
              />
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">Drag tasks here to focus on them</p>
        )}
      </div>
    </>
  );
};
