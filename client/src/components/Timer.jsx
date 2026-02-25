import { useContext, useEffect, useRef, useState } from 'react';
import SettingsContext from '@/context/SettingsContext';
import { useTimer } from '@/context/TimerContext';
import { PlayIcon, PauseIcon, ResetIcon, SettingsIcon } from '@/assets/icons';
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
  const { state: timerState, startTimer, pauseTimer, resetTimer, switchMode, switchView } = useTimer();

  const secondsLeftRef = useRef(settings.sessionMinutes * 60);
  const isPausedRef = useRef(timerState.isPaused);
  const modeRef = useRef(timerState.mode);

  const isSession = timerState.mode === 'session';

  const [secondsLeft, setSecondsLeft] = useState(() => {
    if (timerState.startedAt) {
      const elapsed = Date.now() - timerState.startedAt;
      const totalSeconds = (isSession ? settings.sessionMinutes : settings.breakMinutes) * 60;
      return Math.max(0, totalSeconds - Math.floor(elapsed / 1000));
    }
    return (isSession ? settings.sessionMinutes : settings.breakMinutes) * 60;
  });

  const [stopwatchDisplayMs, setStopwatchDisplayMs] = useState(() => {
    if (timerState.startedAt) {
      return timerState.baseMs + (Date.now() - timerState.startedAt);
    }
    return timerState.baseMs;
  });

  useEffect(() => {
    isPausedRef.current = timerState.isPaused;
  }, [timerState.isPaused]);

  const tick = () => {
    secondsLeftRef.current--;
    setSecondsLeft(secondsLeftRef.current);
  };

  useEffect(() => {
    secondsLeftRef.current = secondsLeft;

    const interval = setInterval(() => {
      if (timerState.isPaused) return;
      if (secondsLeftRef.current === 0) return switchMode();
      tick();
    }, 1000);

    return () => clearInterval(interval);
  }, [settings.sessionMinutes, settings.breakMinutes, timerState.mode, timerState.isPaused, switchMode]);

  useEffect(() => {
    if (!timerState.startedAt || timerState.isPaused) return;

    const interval = setInterval(() => {
      const elapsed = Date.now() - timerState.startedAt;
      setStopwatchDisplayMs(timerState.baseMs + elapsed);
    }, 250);

    return () => clearInterval(interval);
  }, [timerState.startedAt, timerState.isPaused, timerState.baseMs]);

  const totalSeconds = isSession
    ? settings.sessionMinutes * 60
    : settings.breakMinutes * 60;
  const percentage = Math.max(0, Math.min(100, Math.round((secondsLeft / totalSeconds) * 100)));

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
            className={classNames('tab', timerState.view === 'pomodoro' ? 'tab-active' : '')}
          >
            Pomodoro
          </button>
          <button
            type="button"
            onClick={() => switchView()}
            className={classNames('tab', timerState.view === 'stopwatch' ? 'tab-active' : '')}
          >
            Stopwatch
          </button>
        </div>
      </div>
      <hr className="mb-7 border-base-300" />

      {timerState.view === 'pomodoro' ? (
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
            {timerState.isPaused ? (
              <button
                type="button"
                onClick={() => {
                  startTimer();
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
                  pauseTimer();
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
                resetTimer();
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
                !timerState.isPaused ? 'badge-success' : 'badge-ghost',
              )}
            >
              {!timerState.isPaused ? 'Running' : 'Paused'}
            </span>
          </div>

          <div className="timer__progress flex justify-center mb-6">
            <div className="text-6xl font-mono tabular-nums">{stopwatchTime}</div>
          </div>

          <div className="timer__actions flex justify-center gap-4">
            <Link to="/settings" className="btn btn-circle" title="Settings">
              <SettingsIcon />
            </Link>

            {!timerState.isPaused ? (
              <button
                type="button"
                onClick={() => pauseTimer()}
                className="btn btn-circle"
                title="Pause"
              >
                <PauseIcon />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startTimer()}
                className="btn btn-circle"
                title="Start"
              >
                <PlayIcon />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                resetTimer();
                setStopwatchDisplayMs(0);
              }}
              className="btn btn-circle"
              disabled={timerState.isPaused && timerState.baseMs === 0}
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
