import { createContext, useState, useContext, useCallback } from 'react';

const TimerContext = createContext(null);

export const TimerProvider = ({ children }) => {
  const [state, setState] = useState({
    view: 'pomodoro',
    mode: 'session',
    isPaused: true,
    startedAt: null,
    pauseAt: null,
    baseMs: 0,
    currentTaskId: null,
  });

  const startTimer = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isPaused: false,
      startedAt: Date.now(),
      pauseAt: null,
    }));
  }, []);

  const pauseTimer = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isPaused: true,
      pauseAt: Date.now(),
    }));
  }, []);

  const resetTimer = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isPaused: true,
      startedAt: null,
      pauseAt: null,
      baseMs: 0,
    }));
  }, []);

  const switchMode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      mode: prev.mode === 'session' ? 'break' : 'session',
    }));
  }, []);

  const switchView = useCallback(() => {
    setState((prev) => ({
      ...prev,
      view: prev.view === 'pomodoro' ? 'stopwatch' : 'pomodoro',
    }));
  }, []);

  const focusTask = useCallback((taskId) => {
    setState((prev) => ({
      ...prev,
      currentTaskId: taskId,
    }));
  }, []);

  return (
    <TimerContext.Provider
      value={{ state, startTimer, pauseTimer, resetTimer, switchMode, switchView, focusTask }}
    >
      {children}
    </TimerContext.Provider>
  );
};

export const useTimer = () => {
  const context = useContext(TimerContext);
  if (!context) {
    throw new Error('useTimer must be used within TimerProvider');
  }
  return context;
};
