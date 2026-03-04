import {
  createContext,
  useState,
  useContext,
  useCallback,
  useEffect,
} from 'react';

const TimerContext = createContext(null);

const STORAGE_KEY = 'pomodoro_timer_state';

const defaultGeneralState = {
  view: 'pomodoro',
  mode: 'session',
  currentTaskId: null,
};

const defaultPomodoroState = {
  isPaused: true,
  startedAt: null,
  pauseAt: null,
};

const defaultStopwatchState = {
  isPaused: true,
  startedAt: null,
  pauseAt: null,
  baseMs: 0,
};

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const saveState = (general, pomodoro, stopwatch) => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ general, pomodoro, stopwatch }),
    );
  } catch {
    // ignore storage errors
  }
};

export const TimerProvider = ({ children }) => {
  const saved = loadState();

  const [generalState, setGeneralState] = useState(
    saved?.general ?? defaultGeneralState,
  );

  const [pomodoroState, setPomodoroState] = useState(() => {
    const s = saved?.pomodoro ?? defaultPomodoroState;
    // If it was running when saved, recalculate startedAt is still valid — just restore it.
    // The tick useEffect in Timer.jsx will pick up the correct elapsed time.
    return s;
  });

  const [stopwatchState, setStopwatchState] = useState(() => {
    const s = saved?.stopwatch ?? defaultStopwatchState;
    return s;
  });

  // Persist any state change to localStorage
  useEffect(() => {
    saveState(generalState, pomodoroState, stopwatchState);
  }, [generalState, pomodoroState, stopwatchState]);

  const startTimer = useCallback(() => {
    const now = Date.now();
    setGeneralState((prevGeneral) => {
      if (prevGeneral.view === 'pomodoro') {
        setPomodoroState((prev) => ({
          ...prev,
          isPaused: false,
          startedAt: now,
          pauseAt: null,
        }));
        setStopwatchState((prev) => ({
          ...prev,
          isPaused: true,
          pauseAt: prev.isPaused ? prev.pauseAt : now,
        }));
      } else {
        setStopwatchState((prev) => ({
          ...prev,
          isPaused: false,
          startedAt: now,
          pauseAt: null,
        }));
        setPomodoroState((prev) => ({
          ...prev,
          isPaused: true,
          pauseAt: prev.isPaused ? prev.pauseAt : now,
        }));
      }
      return prevGeneral;
    });
  }, []);

  const pauseTimer = useCallback(() => {
    const now = Date.now();
    setGeneralState((prevGeneral) => {
      if (prevGeneral.view === 'pomodoro') {
        setPomodoroState((prev) => ({
          ...prev,
          isPaused: true,
          pauseAt: now,
        }));
      } else {
        setStopwatchState((prev) => ({
          ...prev,
          isPaused: true,
          pauseAt: now,
          baseMs: prev.startedAt
            ? prev.baseMs + (now - prev.startedAt)
            : prev.baseMs,
          startedAt: null,
        }));
      }
      return prevGeneral;
    });
  }, []);

  const resetTimer = useCallback(() => {
    setGeneralState((prevGeneral) => {
      if (prevGeneral.view === 'pomodoro') {
        setPomodoroState((prev) => ({
          ...prev,
          isPaused: true,
          startedAt: null,
          pauseAt: null,
        }));
      } else {
        setStopwatchState((prev) => ({
          ...prev,
          isPaused: true,
          startedAt: null,
          pauseAt: null,
          baseMs: 0,
        }));
      }
      return prevGeneral;
    });
  }, []);

  const stopTimer = useCallback(() => {
    setGeneralState((prevGeneral) => {
      if (prevGeneral.view === 'pomodoro') {
        setPomodoroState((prev) => ({
          ...prev,
          isPaused: true,
          startedAt: null,
          pauseAt: null,
        }));
      } else {
        setStopwatchState((prev) => ({
          ...prev,
          isPaused: true,
          startedAt: null,
          pauseAt: null,
          baseMs: 0,
        }));
      }
      return {
        ...prevGeneral,
        currentTaskId: null,
      };
    });
  }, []);

  const switchMode = useCallback(() => {
    setGeneralState((prev) => ({
      ...prev,
      mode: prev.mode === 'session' ? 'break' : 'session',
    }));
  }, []);

  const switchView = useCallback(() => {
    setGeneralState((prev) => ({
      ...prev,
      view: prev.view === 'pomodoro' ? 'stopwatch' : 'pomodoro',
    }));
  }, []);

  const focusTask = useCallback((taskId) => {
    setGeneralState((prev) => ({
      ...prev,
      currentTaskId: taskId,
    }));
  }, []);

  return (
    <TimerContext.Provider
      value={{
        generalState,
        pomodoroState,
        stopwatchState,
        // For backwards compatibility during transition or if some components still use 'state'
        state: {
          ...generalState,
          ...(generalState.view === 'pomodoro'
            ? pomodoroState
            : stopwatchState),
          isPaused:
            generalState.view === 'pomodoro'
              ? pomodoroState.isPaused
              : stopwatchState.isPaused,
          startedAt:
            generalState.view === 'pomodoro'
              ? pomodoroState.startedAt
              : stopwatchState.startedAt,
          baseMs: stopwatchState.baseMs,
        },
        startTimer,
        pauseTimer,
        resetTimer,
        stopTimer,
        switchMode,
        switchView,
        focusTask,
      }}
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
