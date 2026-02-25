import { useState, useRef, useEffect, useContext } from 'react';
import { Task } from '@/components';
import { TodoArea, FocusArea, CompletedArea } from '@/components/areas';
import { PlusIcon } from '@/assets/icons';
import { api } from '@/services/api';
import AuthContext from '@/context/AuthContext';
import { useTimer } from '@/context/TimerContext';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  useSensors,
  useSensor,
  MouseSensor,
  TouchSensor,
} from '@dnd-kit/core';

export const Todo = () => {
  const { user } = useContext(AuthContext);
  const { state: timerState, focusTask: focusTaskTimer } = useTimer();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [activeDropZone, setActiveDropZone] = useState(null);
  const inputRef = useRef(null);
  const modalRef = useRef(null);
  const [taskTimes, setTaskTimes] = useState({});
  const lastUpdateTimeRef = useRef(null);

  useEffect(() => {
    loadTasks();
  }, [user]);

  const loadTasks = async () => {
    const resolvedUserId = user?.id || user?.user_id;
    if (!resolvedUserId) {
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      const tasksData = await api.getTasks(resolvedUserId, user?.is_guest || false);
      const tasksWithMockTime = (Array.isArray(tasksData) ? tasksData : []).map((task) => ({
        ...task,
        totalTime: Math.floor(Math.random() * 3600000), // Mock totalTime: 0-60 min
      }));
      setTasks(tasksWithMockTime);
      const times = tasksWithMockTime.reduce((acc, task) => {
        acc[task.id] = task.totalTime;
        return acc;
      }, {});
      setTaskTimes(times);
    } catch (err) {
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const sensors = useSensors(
    useSensor(TouchSensor, {
      activationConstraint: {
        // delay: 250,
        tolerance: 5,
      },
    }),
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 10,
      },
    }),
  );

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
    setActiveDropZone(null);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const task = tasks.find((t) => t.id.toString() === active.id);
      let newStatus = task.status;

      switch (over.id) {
        case 'focus-area':
          newStatus = 'focus';
          break;
        case 'todo-area':
          newStatus = 'todo';
          break;
        case 'completed-area':
          newStatus = 'completed';
          break;
        default:
          break;
      }

      if (newStatus !== task.status) {
        setTasks((prev) =>
          prev.map((t) => {
            if (t.id.toString() === active.id) {
              return { ...t, status: newStatus };
            }
            return t;
          }),
        );

        if (newStatus === 'focus') {
          focusTaskTimer(task.id);
        } else if (task.status === 'focus' && newStatus !== 'focus') {
          focusTaskTimer(null);
        }

        api
          .updateTask(task.id, { status: newStatus }, user.id || user.user_id)
          .catch((err) => {
            setError('Failed to update task status');
            setTasks((prev) => [...prev]);
          });
      }
    }

    setActiveId(null);
    setActiveDropZone(null);
  };

  const handleDragOver = (event) => {
    setActiveDropZone(event.over.id);
  };

  const handleDragLeave = () => {
    setActiveDropZone(null);
  };

  const openAddTaskModal = () => {
    modalRef.current.showModal();
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const addTask = async (e) => {
    e.preventDefault();
    const taskName = e.target.task.value;
    if (!taskName.trim()) return;

    const newTask = {
      title: taskName,
      description: '',
      status: 'todo',
      position: tasks.length,
      userId: user.id || user.user_id,
      isGuest: user.is_guest || false,
    };

    try {
      const response = await api.createTask(newTask);
      if (response.id) {
        setTasks((prev) => [...prev, response]);
        e.target.task.value = '';
      }
    } catch (err) {
      setError('Failed to add task');
    }
    modalRef.current.close();
  };

  const toggleCompleted = async (id) => {
    try {
      const task = tasks.find((t) => t.id === id);
      const newStatus = task.status === 'completed' ? 'todo' : 'completed';

      const response = await api.updateTask(
        id,
        { status: newStatus },
        user.id || user.user_id,
      );

      if (response) {
        setTasks((prev) =>
          prev.map((task) => {
            if (task.id === id) {
              return { ...task, status: newStatus };
            }
            return task;
          }),
        );
      }
    } catch (err) {
      console.error('Update task error:', err);
      setError('Failed to update task');
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.deleteTask(id, user.id || user.user_id);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (err) {
      setError('Failed to delete task');
    }
  };

  const updateTask = async (id, updates) => {
    try {
      const response = await api.updateTask(
        id,
        updates,
        user.id || user.user_id,
      );
      if (response) {
        setTasks((prev) =>
          prev.map((task) => {
            if (task.id === id) {
              return { ...task, ...updates };
            }
            return task;
          }),
        );
      }
    } catch (err) {
      console.error('Update task error:', err);
      setError('Failed to update task');
    }
  };

  const setFocusTask = async (id) => {
    focusTaskTimer(id);

    try {
      const response = await api.updateTask(
        id,
        { status: 'focus' },
        user.id || user.user_id,
      );
      if (response) {
        setTasks((prev) =>
          prev.map((task) => {
            if (task.id === id) {
              return { ...task, status: 'focus' };
            }
            return task;
          }),
        );
      }
    } catch (err) {
      console.error('Failed to set task to focus:', err);
    }
  };

  useEffect(() => {
    if (timerState.currentTaskId && !timerState.isPaused && timerState.startedAt) {
      lastUpdateTimeRef.current = Date.now();

      const interval = setInterval(() => {
        const now = Date.now();
        const elapsed = now - lastUpdateTimeRef.current;
        lastUpdateTimeRef.current = now;

        setTaskTimes((prev) => {
          const newTimes = { ...prev };
          newTimes[timerState.currentTaskId] =
            (prev[timerState.currentTaskId] || 0) + elapsed;
          return newTimes;
        });
      }, 250);
      return () => clearInterval(interval);
    }
  }, [timerState.currentTaskId, timerState.isPaused, timerState.startedAt]);

  if (loading) {
    return <div className="loading loading-spinner loading-lg"></div>;
  }

  return (
    <div className="todo w-full bg-base-200 p-5 md:p-6 rounded-2xl shadow-xl h-full">
      {error && <div className="alert alert-error mb-4">{error}</div>}
      <div className="todo__header flex justify-between">
        <h2 className="todo__title text-2xl md:text-3xl mb-6">Todo</h2>
        <div className="todo__stats">
          {tasks.length > 0 && <p>Total tasks: {tasks.length}</p>}
          {tasks.length > 0 && (
            <p>
              Completed tasks:{' '}
              {tasks.filter((task) => task.status === 'completed').length}
            </p>
          )}
        </div>
      </div>
      <hr className="border-base-300 mb-7" />

      <DndContext
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        collisionDetection={closestCenter}
        sensors={sensors}
      >
        <FocusArea
          tasks={tasks.filter((task) => task.status === 'focus')}
          onToggleCompleted={toggleCompleted}
          onDeleteTask={deleteTask}
          onUpdateTask={updateTask}
          setFocusTask={setFocusTask}
          isActive={activeDropZone === 'focus-area'}
          timerState={timerState}
          taskTimes={taskTimes}
        />
        <TodoArea
          tasks={tasks.filter((task) => task.status === 'todo')}
          onToggleCompleted={toggleCompleted}
          onDeleteTask={deleteTask}
          onUpdateTask={updateTask}
          setFocusTask={setFocusTask}
          openAddTaskModal={openAddTaskModal}
          isActive={activeDropZone === 'todo-area'}
          timerState={timerState}
          taskTimes={taskTimes}
        />
        <CompletedArea
          tasks={tasks.filter((task) => task.status === 'completed')}
          onToggleCompleted={toggleCompleted}
          onDeleteTask={deleteTask}
          onUpdateTask={updateTask}
          setFocusTask={setFocusTask}
          isActive={activeDropZone === 'completed-area'}
          timerState={timerState}
          taskTimes={taskTimes}
        />

        <DragOverlay>
          {activeId ? (
            <Task
              task={tasks.find((t) => t.id.toString() === activeId)}
              toggleCompleted={() => {}}
              deleteTask={() => {}}
              updateTask={updateTask}
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      <dialog ref={modalRef} id="new-task-modal" className="modal">
        <div className="modal-box">
          <form method="dialog">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
              ✕
            </button>
          </form>
          <h3 className="font-bold text-lg">New Task</h3>
          <form className="flex gap-4 py-5" onSubmit={addTask}>
            <input
              type="text"
              name="task"
              ref={inputRef}
              placeholder="Type here"
              className="todo__input input input-bordered input-info w-full"
            />
            <button className="todo__submit-btn btn btn-info btn-square">
              <PlusIcon />
            </button>
          </form>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    </div>
  );
};
