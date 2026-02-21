import { useContext, useEffect, useRef, useState } from 'react';
import SettingsContext from '@/context/SettingsContext';
import { PlayIcon, PauseIcon, ResetIcon, SettingsIcon } from '@/assets/icons';
import { classNames } from '@/utils/classNames';
import { Link } from 'react-router-dom';

const TIMER_VIEW_STORAGE_KEY = 'pomodoro-todo.timer.view';
const STOPWATCH_STORAGE_KEY = 'pomodoro-todo.timer.stopwatch';

const pad2 = (value) => {
  const v = Number(value) || 0;
  return v < 10 ? `0${v}` : String(v);
};

const formatDurationMs = (ms) => {
  const safeMs = Number.isFinite(ms) ? Math.max(0, ms) : 0;
  const totalSeconds = Math.floor(safeMs / 1000);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${pad2(minutes)}:${pad2(seconds)}`;
  }

  return `${minutes}:${pad2(seconds)}`;
};

const loadTimerView = () => {
  try {
    const raw = window.localStorage.getItem(TIMER_VIEW_STORAGE_KEY);
    return raw === 'stopwatch' ? 'stopwatch' : 'pomodoro';
  } catch {
    return 'pomodoro';
  }
};

const persistTimerView = (view) => {
  try {
    window.localStorage.setItem(TIMER_VIEW_STORAGE_KEY, view);
  } catch {
    // ignore
  }
};

const loadStopwatchState = () => {
  const fallback = { running: false, baseMs: 0, startedAtMs: null };

  try {
    const raw = window.localStorage.getItem(STOPWATCH_STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw);
    const running = Boolean(parsed?.running);
    const baseMs = Number.isFinite(parsed?.baseMs) ? Math.max(0, parsed.baseMs) : 0;
    const startedAtMs = Number.isFinite(parsed?.startedAtMs)
      ? Math.max(0, parsed.startedAtMs)
      : null;

    if (running && startedAtMs === null) {
      return { ...fallback, baseMs };
    }

    return { running, baseMs, startedAtMs };
  } catch {
    return fallback;
  }
};

const persistStopwatchState = (state) => {
  try {
    window.localStorage.setItem(STOPWATCH_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
};

export const Timer = () => {
  const settings = useContext(SettingsContext);

  const [view, setView] = useState(() => loadTimerView());

  const [isPaused, setIsPaused] = useState(true);
  const [mode, setMode] = useState('session');
  const [secondsLeft, setSecondsLeft] = useState(() => settings.sessionMinutes * 60);

  const [stopwatch, setStopwatch] = useState(() => loadStopwatchState());
  const stopwatchRef = useRef(stopwatch);
  const [stopwatchDisplayMs, setStopwatchDisplayMs] = useState(() => {
    const initial = loadStopwatchState();
    if (!initial.running || initial.startedAtMs === null) return initial.baseMs;
    return initial.baseMs + (Date.now() - initial.startedAtMs);
  });

  const secondsLeftRef = useRef(secondsLeft);
  const isPausedRef = useRef(isPaused);
  const modeRef = useRef(mode);

  const isSession = mode === 'session';

  const pausePomodoro = () => {
    setIsPaused(true);
    isPausedRef.current = true;
  };

  const updateStopwatch = (updater) => {
    setStopwatch((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      persistStopwatchState(next);
      return next;
    });
  };

  const pauseStopwatch = () => {
    const now = Date.now();
    updateStopwatch((prev) => {
      if (!prev.running || prev.startedAtMs === null) return prev;
      const elapsed = prev.baseMs + (now - prev.startedAtMs);
      return { ...prev, running: false, baseMs: elapsed, startedAtMs: null };
    });
  };

  const switchView = (nextView) => {
    if (nextView === view) return;
    if (view === 'pomodoro') pausePomodoro();
    if (view === 'stopwatch') pauseStopwatch();
    setView(nextView);
    persistTimerView(nextView);
  };

  const tick = () => {
    secondsLeftRef.current--;
    setSecondsLeft(secondsLeftRef.current);
  };

  const switchMode = () => {
    const nextMode = modeRef.current === 'session' ? 'break' : 'session';
    const nextSeconds =
      (nextMode === 'session' ? settings.sessionMinutes : settings.breakMinutes) * 60;

    setMode(nextMode);
    modeRef.current = nextMode;
    setSecondsLeft(nextSeconds);
    secondsLeftRef.current = nextSeconds;
  };

  useEffect(() => {
    pausePomodoro();
    setMode('session');
    modeRef.current = 'session';
    secondsLeftRef.current = settings.sessionMinutes * 60;
    setSecondsLeft(secondsLeftRef.current);

    const interval = setInterval(() => {
      if (isPausedRef.current) return;
      if (secondsLeftRef.current === 0) return switchMode();
      tick();
    }, 1000);

    return () => clearInterval(interval);
  }, [settings.sessionMinutes, settings.breakMinutes]);

  useEffect(() => {
    stopwatchRef.current = stopwatch;
    if (!stopwatch.running || stopwatch.startedAtMs === null) {
      setStopwatchDisplayMs(stopwatch.baseMs);
    }
  }, [stopwatch]);

  useEffect(() => {
    if (!stopwatch.running || stopwatch.startedAtMs === null) return;

    const interval = setInterval(() => {
      const current = stopwatchRef.current;
      if (!current.running || current.startedAtMs === null) return;
      setStopwatchDisplayMs(current.baseMs + (Date.now() - current.startedAtMs));
    }, 250);

    return () => clearInterval(interval);
  }, [stopwatch.running, stopwatch.startedAtMs]);

  useEffect(() => {
    if (view === 'pomodoro' && stopwatch.running) pauseStopwatch();
    if (view === 'stopwatch' && !isPausedRef.current) pausePomodoro();
  }, [view, stopwatch.running]);

  const totalSeconds = isSession
    ? settings.sessionMinutes * 60
    : settings.breakMinutes * 60;
  const percentage = Math.max(0, Math.min(100, Math.round((secondsLeft / totalSeconds) * 100)));

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = pad2(secondsLeft % 60);

  const stopwatchTime = formatDurationMs(stopwatchDisplayMs);

  return (
    <div className="timer p-4 md:p-6 border shadow-sm md:w-2/4 border-gray-400/30 rounded-xl">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h2 className="timer__title text-2xl">Timer</h2>
        <div className="tabs tabs-boxed">
          <button
            type="button"
            onClick={() => switchView('pomodoro')}
            className={classNames('tab', view === 'pomodoro' ? 'tab-active' : '')}
          >
            Pomodoro
          </button>
          <button
            type="button"
            onClick={() => switchView('stopwatch')}
            className={classNames('tab', view === 'stopwatch' ? 'tab-active' : '')}
          >
            Stopwatch
          </button>
        </div>
      </div>
      <hr className="mb-6 border-gray-400/30" />

      {view === 'pomodoro' ? (
        <>
          <div className="timer__controls flex items-center justify-between mb-16">
            <p className="text-lg">Mode:</p>
            <button
              type="button"
              onClick={() => switchMode()}
              className={classNames(
                'btn btn-sm btn-outline',
                isSession ? 'btn-accent' : 'btn-warning',
              )}
            >
              {isSession ? 'Focus' : 'Break'}
            </button>
          </div>

          <div className="timer__progress flex justify-center mb-6">
            <div
              className={classNames(
                'radial-progress text-5xl',
                isSession ? 'text-accent' : 'text-warning',
              )}
              style={{
                '--value': percentage,
                '--size': '200px',
                '--thickness': '8px',
              }}
              role="progressbar"
            >
              {minutes}:{seconds}
            </div>
          </div>

          <div className="timer__actions flex justify-center gap-4">
            <Link to="/settings" className="btn btn-circle" title="Settings">
              <SettingsIcon />
            </Link>
            {isPaused ? (
              <button
                type="button"
                onClick={() => {
                  pauseStopwatch();
                  setIsPaused(false);
                  isPausedRef.current = false;
                }}
                className="btn btn-circle"
                title="Start"
              >
                <PlayIcon />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsPaused(true);
                  isPausedRef.current = true;
                }}
                className="btn btn-circle"
                title="Pause"
              >
                <PauseIcon />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                pausePomodoro();
                setMode('session');
                modeRef.current = 'session';
                setSecondsLeft(settings.sessionMinutes * 60);
                secondsLeftRef.current = settings.sessionMinutes * 60;
              }}
              className="btn btn-circle"
              title="Reset"
            >
              <ResetIcon />
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="timer__controls flex items-center justify-between mb-16">
            <p className="text-lg">Status:</p>
            <span
              className={classNames(
                'badge',
                stopwatch.running ? 'badge-success' : 'badge-ghost',
              )}
            >
              {stopwatch.running ? 'Running' : 'Paused'}
            </span>
          </div>

          <div className="timer__progress flex justify-center mb-6">
            <div className="text-6xl font-mono tabular-nums">{stopwatchTime}</div>
          </div>

          <div className="timer__actions flex justify-center gap-4">
            <Link to="/settings" className="btn btn-circle" title="Settings">
              <SettingsIcon />
            </Link>

            {stopwatch.running ? (
              <button
                type="button"
                onClick={() => pauseStopwatch()}
                className="btn btn-circle"
                title="Pause"
              >
                <PauseIcon />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  pausePomodoro();
                  const now = Date.now();
                  updateStopwatch((prev) => {
                    if (prev.running) return prev;
                    return { ...prev, running: true, startedAtMs: now };
                  });
                }}
                className="btn btn-circle"
                title="Start"
              >
                <PlayIcon />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                updateStopwatch({ running: false, baseMs: 0, startedAtMs: null });
              }}
              className="btn btn-circle"
              disabled={!stopwatch.running && stopwatch.baseMs === 0}
              title="Reset"
            >
              <ResetIcon />
            </button>
          </div>
        </>
      )}
    </div>
  );
};
