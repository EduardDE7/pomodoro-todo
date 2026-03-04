import { useContext, useEffect, useRef, useState } from 'react';
import SettingsContext from '@/context/SettingsContext';
import { useTimer } from '@/context/TimerContext';
import {
  PlayIcon,
  PauseIcon,
  ResetIcon,
  SettingsIcon,
  StopIcon,
} from '@/assets/icons';
import { classNames } from '@/utils/classNames';
import { Link } from 'react-router-dom';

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

export const Timer = () => {
  const settings = useContext(SettingsContext);
  const {
    generalState,
    pomodoroState,
    stopwatchState,
    startTimer,
    pauseTimer,
    resetTimer,
    stopTimer,
    switchMode,
    switchView,
  } = useTimer();

  const secondsLeftRef = useRef(settings.sessionMinutes * 60);
  const isPomodoroPausedRef = useRef(pomodoroState.isPaused);
  const isStopwatchPausedRef = useRef(stopwatchState.isPaused);
  const modeRef = useRef(generalState.mode);

  const isSession = generalState.mode === 'session';

  const [secondsLeft, setSecondsLeft] = useState(() => {
    if (pomodoroState.startedAt && !pomodoroState.isPaused) {
      const elapsed = Date.now() - pomodoroState.startedAt;
      const totalSeconds =
        (isSession ? settings.sessionMinutes : settings.breakMinutes) * 60;
      return Math.max(0, totalSeconds - Math.floor(elapsed / 1000));
    }
    return (isSession ? settings.sessionMinutes : settings.breakMinutes) * 60;
  });

  const [stopwatchDisplayMs, setStopwatchDisplayMs] = useState(() => {
    if (stopwatchState.startedAt && !stopwatchState.isPaused) {
      return stopwatchState.baseMs + (Date.now() - stopwatchState.startedAt);
    }
    return stopwatchState.baseMs;
  });

  useEffect(() => {
    isPomodoroPausedRef.current = pomodoroState.isPaused;
  }, [pomodoroState.isPaused]);

  useEffect(() => {
    isStopwatchPausedRef.current = stopwatchState.isPaused;
  }, [stopwatchState.isPaused]);

  const tick = () => {
    secondsLeftRef.current--;
    setSecondsLeft(secondsLeftRef.current);
  };

  useEffect(() => {
    secondsLeftRef.current = secondsLeft;

    const interval = setInterval(() => {
      if (pomodoroState.isPaused) return;
      if (secondsLeftRef.current === 0) return switchMode();
      tick();
    }, 1000);

    return () => clearInterval(interval);
  }, [
    settings.sessionMinutes,
    settings.breakMinutes,
    generalState.mode,
    pomodoroState.isPaused,
    switchMode,
  ]);

  useEffect(() => {
    if (!stopwatchState.startedAt || stopwatchState.isPaused) return;

    const interval = setInterval(() => {
      const elapsed = Date.now() - stopwatchState.startedAt;
      setStopwatchDisplayMs(stopwatchState.baseMs + elapsed);
    }, 250);

    return () => clearInterval(interval);
  }, [
    stopwatchState.startedAt,
    stopwatchState.isPaused,
    stopwatchState.baseMs,
  ]);

  // Synchronize baseMs when stopwatch pauses or stops
  useEffect(() => {
    if (stopwatchState.isPaused) {
      setStopwatchDisplayMs(stopwatchState.baseMs);
    }
    if (!stopwatchState.startedAt && stopwatchState.baseMs === 0) {
      setStopwatchDisplayMs(0);
    }
  }, [
    stopwatchState.isPaused,
    stopwatchState.baseMs,
    stopwatchState.startedAt,
  ]);

  // Synchronize secondsLeft when pomodoro stops
  useEffect(() => {
    if (!pomodoroState.startedAt) {
      const initialSeconds =
        (generalState.mode === 'session'
          ? settings.sessionMinutes
          : settings.breakMinutes) * 60;
      setSecondsLeft(initialSeconds);
      secondsLeftRef.current = initialSeconds;
    }
  }, [
    pomodoroState.startedAt,
    generalState.mode,
    settings.sessionMinutes,
    settings.breakMinutes,
  ]);

  const totalSeconds = isSession
    ? settings.sessionMinutes * 60
    : settings.breakMinutes * 60;
  const percentage = Math.max(
    0,
    Math.min(100, Math.round((secondsLeft / totalSeconds) * 100)),
  );

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = pad2(secondsLeft % 60);

  const stopwatchTime = formatDurationMs(stopwatchDisplayMs);

  return (
    <div className="timer w-full p-5 md:p-6 bg-base-200 shadow-xl rounded-2xl h-full">
      <div className="flex items-center justify-between gap-4 mb-7">
        <h2 className="timer__title text-2xl md:text-3xl">Timer</h2>
        <div className="tabs tabs-boxed">
          <button
            type="button"
            onClick={() => switchView()}
            className={classNames(
              'tab',
              generalState.view === 'pomodoro' ? 'tab-active' : '',
            )}
          >
            Pomodoro
          </button>
          <button
            type="button"
            onClick={() => switchView()}
            className={classNames(
              'tab',
              generalState.view === 'stopwatch' ? 'tab-active' : '',
            )}
          >
            Stopwatch
          </button>
        </div>
      </div>
      <hr className="mb-7 border-base-300" />

      {generalState.view === 'pomodoro' ? (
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
            {pomodoroState.isPaused ? (
              <button
                type="button"
                onClick={() => {
                  startTimer();
                }}
                className="btn btn-circle"
                title="Start"
                disabled={!generalState.currentTaskId}
              >
                <PlayIcon />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  pauseTimer();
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
                stopTimer();
                setSecondsLeft(settings.sessionMinutes * 60);
                secondsLeftRef.current = settings.sessionMinutes * 60;
              }}
              className="btn btn-circle btn-error"
              disabled={pomodoroState.isPaused && secondsLeft === totalSeconds}
              title="Stop and Unfocus"
            >
              <StopIcon />
            </button>
          </div>
          {!generalState.currentTaskId && (
            <p className="text-center text-sm text-base-content/60 mt-6 italic">
              Чтобы начать, перетяните задачу в фокус
            </p>
          )}
        </>
      ) : (
        <>
          <div className="timer__controls flex items-center justify-between mb-16">
            <p className="text-lg">Status:</p>
            <span
              className={classNames(
                'badge',
                !stopwatchState.isPaused ? 'badge-success' : 'badge-ghost',
              )}
            >
              {!stopwatchState.isPaused ? 'Running' : 'Paused'}
            </span>
          </div>

          <div className="timer__progress flex justify-center mb-6">
            <div
              className={classNames(
                'flex items-center justify-center rounded-full border-8 text-5xl',
                'border-base-300 text-base-content',
              )}
              style={{
                width: '200px',
                height: '200px',
              }}
            >
              {stopwatchTime}
            </div>
          </div>

          <div className="timer__actions flex justify-center gap-4">
            <Link to="/settings" className="btn btn-circle" title="Settings">
              <SettingsIcon />
            </Link>

            {stopwatchState.isPaused ? (
              <button
                type="button"
                onClick={() => startTimer()}
                className="btn btn-circle"
                title="Start"
                disabled={!generalState.currentTaskId}
              >
                <PlayIcon />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => pauseTimer()}
                className="btn btn-circle"
                title="Pause"
              >
                <PauseIcon />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                stopTimer();
                setStopwatchDisplayMs(0);
              }}
              className="btn btn-circle btn-error"
              disabled={stopwatchState.isPaused && stopwatchState.baseMs === 0}
              title="Stop and Unfocus"
            >
              <StopIcon />
            </button>
          </div>
          {!generalState.currentTaskId && (
            <p className="text-center text-sm text-base-content/60 mt-6 italic">
              Чтобы начать, перетяните задачу в фокус
            </p>
          )}
        </>
      )}
    </div>
  );
};
