import React, { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { classNames } from '@/utils/classNames';
import {
  DeleteIcon,
  EditIcon,
  CompleteIcon,
  MoreIcon,
  FocusIcon,
  DragIcon,
} from '@/assets/icons';

export const Task = ({
  task,
  deleteTask,
  toggleCompleted,
  updateTask,
  setFocusTask,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(task.title);

  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: task.id.toString(),
    data: task,
    attributes: {
      tabIndex: 0,
      role: 'button',
    },
    listeners: {
      mouseDown: (event) => {
        if (event.target.closest('.drag-icon')) {
          listeners.mouseDown(event);
        } else {
          event.preventDefault();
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

  const handleEdit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (editedTitle.trim() === '') return;

    try {
      await updateTask(task.id, { title: editedTitle });
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSave(e);
    } else if (e.key === 'Escape') {
      setEditedTitle(task.title);
      setIsEditing(false);
    }
  };

  const handleFocus = () => {
    setFocusTask(task.id);
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className="task flex items-baseline justify-between gap-4 bg-base-200 py-3 px-1 rounded-lg"
      {...attributes}
    >
      <div className="flex items-center">
        <button
          className="btn btn-square btn-ghost hover:bg-transparent drag-icon cursor-move"
          {...listeners}
        >
          <DragIcon />
        </button>
        <input
          type="checkbox"
          checked={task.status === 'completed'}
          onChange={handleCheckboxChange}
          className="task__checkbox checkbox checkbox-success"
          data-no-drag
        />
      </div>
      {isEditing ? (
        <input
          type="text"
          value={editedTitle}
          onChange={(e) => setEditedTitle(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          className="task__input input input-ghost flex-1 -translate-y-[6px] focus:outline-none focus:ring-0 focus:border-none p-0"
          autoFocus
          data-no-drag
        />
      ) : (
        <p
          className={classNames(
            'task__name flex-1 w-10 overflow-hidden -translate-y-[6px] cursor-default',
            task.status === 'completed'
              ? 'line-through decoration-green-500 text-gray-500/70'
              : ''
          )}
        >
          {task.title}
        </p>
      )}
      {isEditing && (
        <li>
          <button
            className="task__complete-btn btn btn-square btn-outline btn-success"
            onClick={handleSave}
            data-no-drag
          >
            <CompleteIcon />
          </button>
        </li>
      )}
      <div className="task__actions flex gap-2">
        <div className="dropdown dropdown-end">
          <label
            tabIndex={0}
            className="btn btn-square btn-ghost hover:bg-transparent"
          >
            <MoreIcon />
          </label>
          <ul
            tabIndex={0}
            className="dropdown-content menu gap-1 py-2 shadow bg-base-100 rounded-box w-32 z-50"
          >
            <li>
              <button
                className="task__focus-btn btn btn-sm btn-outline btn-info"
                onClick={handleFocus}
                data-no-drag
              >
                <FocusIcon />
                Focus
              </button>
            </li>
            <li>
              <button
                className="task__edit-btn btn btn-sm btn-outline btn-warning"
                onClick={handleEdit}
                data-no-drag
              >
                <EditIcon />
                Edit
              </button>
            </li>
            <li>
              <button
                className="task__delete-btn btn btn-sm btn-error"
                onClick={handleDelete}
                data-no-drag
              >
                <DeleteIcon />
                Delete
              </button>
            </li>
          </ul>
        </div>
      </div>
    </li>
  );
};
