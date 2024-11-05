import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { classNames } from '@/utils/classNames';

export const Task = ({ task, deleteTask, toggleCompleted }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: task.id.toString(),
    data: task,
    attributes: {
      tabIndex: 0,
      role: 'button',
    },
    listeners: {
      mousedown: (event) => {
        if (event.target.closest('[data-no-drag]')) {
          event.stopPropagation();
        }
      },
    },
  });

  const style = transform
    ? {
        transform: CSS.Translate.toString(transform),
      }
    : undefined;

  const handleCheckboxChange = (e) => {
    e.stopPropagation();
    toggleCompleted(task.id);
  };

  const handleDelete = (e) => {
    e.preventDefault();

    e.stopPropagation();
    deleteTask(task.id);
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className="task flex items-center justify-between gap-4 bg-base-200 p-3 rounded-lg cursor-move"
      {...attributes}
      {...listeners}
    >
      <input
        type="checkbox"
        checked={task.status === 'completed'}
        onChange={handleCheckboxChange}
        className="task__checkbox checkbox checkbox-success"
      />
      <p
        className={classNames(
          'task__name text-lg  flex-1 w-10 overflow-hidden',
          task.status === 'completed' ? 'line-through decoration-green-700' : ''
        )}
      >
        {task.title}
      </p>
      {/* {task.tags && task.tags.length > 0 && (
        <div className="task__tags flex gap-1">
          {task.tags.map((tag) => (
            <span key={tag} className="badge badge-accent">
              {tag}
            </span>
          ))}
        </div>
      )} */}
      <button
        className="task__delete-btn btn btn-sm btn-outline btn-error"
        onClick={handleDelete}
        data-no-drag
      >
        Delete
      </button>
    </li>
  );
};
