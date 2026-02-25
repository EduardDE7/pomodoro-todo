import React, { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { classNames } from '@/utils/classNames';
import {
  DeleteIcon,
  EditIcon,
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
  totalTime = 0,
  actualTime = null,
  isFocused = false,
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

  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={classNames(
        'task flex items-center justify-between gap-[10px] bg-base-200 py-3 px-1 rounded-lg cursor-default',
        isFocused ? 'border-2 border-accent' : ''
      )}
      {...attributes}
    >
      <button
        className="btn btn-square btn-ghost hover:bg-transparent drag-icon cursor-move"
        {...listeners}
      >
        <DragIcon />
      </button>
      <div className="flex-1 flex items-center gap-[10px]">
        <input
          type="checkbox"
          checked={task.status === 'completed'}
          onChange={handleCheckboxChange}
          className="task__checkbox checkbox checkbox-success"
          data-no-drag
        />
        {isEditing ? (
          <input
            type="text"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            className="task__input input input-ghost w-full focus:outline-none focus:ring-0 focus:border-none p-1"
            autoFocus
            data-no-drag
          />
        ) : (
          <>
            <p
              className={classNames(
                'task__name flex-1 w-10 overflow-hidden',
                task.status === 'completed'
                  ? 'line-through decoration-green-500 text-gray-500/70'
                  : ''
              )}
            >
              {task.title}
            </p>
            <span className="text-xs text-gray-500">
              {actualTime !== null ? formatTime(actualTime) : formatTime(totalTime)}
            </span>
          </>
        )}
      </div>
      <div className="task__actions flex gap-2">
        {!isFocused && (
          <button
            className="btn btn-square btn-ghost hover:bg-transparent"
            onClick={handleFocus}
            data-no-drag
            title="Focus"
          >
            <FocusIcon />
          </button>
        )}
        <div className="dropdown dropdown-end">
          <label
            tabIndex={0}
            className="btn btn-square btn-ghost hover:bg-transparent"
          >
            <MoreIcon />
          </label>
          <ul
            tabIndex={0}
            className="dropdown-content menu gap-1 py-2 shadow bg-base-100 rounded-lg w-fit z-50"
          >
            <li>
              <button
                className="task__focus-btn px-2"
                onClick={handleFocus}
                data-no-drag
              >
                <FocusIcon />
                Focus
              </button>
            </li>
            <li>
              <button
                className="task__edit-btn px-2"
                onClick={handleEdit}
                data-no-drag
              >
                <EditIcon />
                Edit
              </button>
            </li>
            <li>
              <button
                className="task__delete-btn text-error px-2"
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
