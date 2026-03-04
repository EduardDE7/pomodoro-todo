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
  const {
    generalState,
    pomodoroState,
    stopwatchState,
    state: timerState,
    focusTask: focusTaskTimer,
    startTimer,
    pauseTimer,
    stopTimer,
  } = useTimer();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [activeDropZone, setActiveDropZone] = useState(null);
  const inputRef = useRef(null);
  const modalRef = useRef(null);
  const [taskTimes, setTaskTimes] = useState({});
  const lastSyncedTimeRef = useRef({});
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
      const tasksData = await api.getTasks(
        resolvedUserId,
        user?.is_guest || false,
      );
      const tasksList = Array.isArray(tasksData) ? tasksData : [];
      setTasks(tasksList);
      const times = tasksList.reduce((acc, task) => {
        acc[task.id] = task.totalTimeMs || 0;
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
        let tasksToUpdate = [{ id: task.id, status: newStatus }];

        // Enforce single focus if moving to focus-area
        if (newStatus === 'focus') {
          const existingFocusTask = tasks.find(
            (t) => t.status === 'focus' && t.id.toString() !== active.id,
          );
          if (existingFocusTask) {
            tasksToUpdate.push({ id: existingFocusTask.id, status: 'todo' });
          }
        }

        setTasks((prev) =>
          prev.map((t) => {
            const update = tasksToUpdate.find((u) => u.id === t.id);
            if (update) {
              return { ...t, status: update.status };
            }
            return t;
          }),
        );

        if (newStatus === 'focus') {
          focusTaskTimer(task.id);
          startTimer();
        } else if (
          newStatus === 'completed' &&
          task.id === generalState.currentTaskId
        ) {
          const currentMs = taskTimes[task.id] || 0;
          api
            .updateTask(
              task.id,
              { status: newStatus, totalTimeMs: currentMs },
              user.id || user.user_id,
            )
            .then(() => {
              lastSyncedTimeRef.current[task.id] = currentMs;
            });
          stopTimer();
        } else if (task.status === 'focus' && newStatus !== 'focus') {
          focusTaskTimer(null);
          pauseTimer();
        }

        Promise.all(
          tasksToUpdate.map((u) =>
            api.updateTask(u.id, { status: u.status }, user.id || user.user_id),
          ),
        ).catch((err) => {
          setError('Failed to update task status');
          loadTasks(); // Recover state on error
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

        if (newStatus === 'completed' && id === generalState.currentTaskId) {
          const currentMs = taskTimes[id] || 0;
          api
            .updateTask(
              id,
              { status: newStatus, totalTimeMs: currentMs },
              user.id || user.user_id,
            )
            .then(() => {
              lastSyncedTimeRef.current[id] = currentMs;
            });
          stopTimer();
        } else {
          // Standard update if not completing the active task
          api.updateTask(id, { status: newStatus }, user.id || user.user_id);
        }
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
    const existingFocusTask = tasks.find(
      (t) => t.status === 'focus' && t.id !== id,
    );
    const tasksToUpdate = [{ id, status: 'focus' }];
    if (existingFocusTask) {
      tasksToUpdate.push({ id: existingFocusTask.id, status: 'todo' });
    }

    focusTaskTimer(id);
    startTimer();

    try {
      setTasks((prev) =>
        prev.map((task) => {
          const update = tasksToUpdate.find((u) => u.id === task.id);
          if (update) {
            return { ...task, status: update.status };
          }
          return task;
        }),
      );

      await Promise.all(
        tasksToUpdate.map((u) =>
          api.updateTask(u.id, { status: u.status }, user.id || user.user_id),
        ),
      );
    } catch (err) {
      console.error('Failed to set task to focus:', err);
      loadTasks(); // Recover state
    }
  };

  // Listen for the "Stop" button press (currentTaskId becomes null)
  // and unfocus the task if we still have one in focus locally
  useEffect(() => {
    if (generalState.currentTaskId === null) {
      const focusedTask = tasks.find((t) => t.status === 'focus');
      if (focusedTask) {
        // Immediate sync before unfocusing
        const currentMs = taskTimes[focusedTask.id] || 0;
        api
          .updateTask(
            focusedTask.id,
            { status: 'todo', totalTimeMs: currentMs },
            user.id || user.user_id,
          )
          .then(() => {
            lastSyncedTimeRef.current[focusedTask.id] = currentMs;
          });
        updateTask(focusedTask.id, { status: 'todo' });
      }
    }
  }, [generalState.currentTaskId]);

  // Periodic Sync (every 30 seconds)
  useEffect(() => {
    const syncInterval = setInterval(() => {
      const taskId = generalState.currentTaskId;
      if (!taskId) return;

      const currentMs = taskTimes[taskId] || 0;
      const lastSynced = lastSyncedTimeRef.current[taskId] || 0;

      // Only sync if time actually changed (more than 1s difference)
      if (Math.abs(currentMs - lastSynced) > 1000) {
        api
          .updateTask(
            taskId,
            { totalTimeMs: currentMs },
            user.id || user.user_id,
          )
          .then(() => {
            lastSyncedTimeRef.current[taskId] = currentMs;
          })
          .catch(console.error);
      }
    }, 30000);

    return () => clearInterval(syncInterval);
  }, [generalState.currentTaskId, taskTimes, user]);

  // Page Unload Sync
  useEffect(() => {
    const handleBeforeUnload = () => {
      const taskId = generalState.currentTaskId;
      if (!taskId) return;
      const currentMs = taskTimes[taskId] || 0;
      const url = `${import.meta.env.VITE_API_URL}/tasks/${taskId}?userId=${user.id || user.user_id}`;

      // Use keepalive fetch for reliability during unload
      fetch(url, {
        method: 'PATCH',
        keepalive: true,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ totalTimeMs: currentMs }),
      });
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [generalState.currentTaskId, taskTimes, user]);

  useEffect(() => {
    if (
      generalState.currentTaskId &&
      !timerState.isPaused &&
      timerState.startedAt
    ) {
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
