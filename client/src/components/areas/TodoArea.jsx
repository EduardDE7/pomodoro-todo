import { useDroppable } from '@dnd-kit/core';
import { Task } from '@/components/Task';

export const TodoArea = ({ tasks, onToggleCompleted, onDeleteTask }) => {
  const { setNodeRef } = useDroppable({
    id: 'todo-area',
  });

  return (
    <div ref={setNodeRef} className="todo__list mb-6">
      <h3 className="todo__todo-title text-lg mb-4">Todo:</h3>
      {tasks.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {tasks.map((task) => (
            <Task
              key={task.id}
              task={task}
              toggleCompleted={onToggleCompleted}
              deleteTask={onDeleteTask}
            />
          ))}
        </ul>
      ) : (
        <p className="text-gray-500">No tasks</p>
      )}
    </div>
  );
};
