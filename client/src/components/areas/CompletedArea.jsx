import { useDroppable } from '@dnd-kit/core';
import { Task } from '@/components/Task';

export const CompletedArea = ({ tasks, onToggleCompleted, onDeleteTask }) => {
  const { setNodeRef } = useDroppable({
    id: 'completed-area',
  });

  return (
    <div ref={setNodeRef} className="todo__completed mb-6">
      <h3 className="todo__completed-title text-lg mb-4">Completed:</h3>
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
        <p className="text-gray-500">No completed tasks</p>
      )}
    </div>
  );
};
