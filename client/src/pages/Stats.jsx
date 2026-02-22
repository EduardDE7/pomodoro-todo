import { useState } from 'react';
import { Link } from 'react-router-dom';

export const Stats = () => {
  const [stats] = useState({
    totalTime: {
      pomodoro: 7200000, // 2 hours
      break: 1800000, // 30 minutes
      stopwatch: 3600000, // 1 hour
    },
    byDay: [
      { date: '2024-02-20', duration: 3600000, type: 'pomodoro' },
      { date: '2024-02-20', duration: 900000, type: 'break' },
      { date: '2024-02-19', duration: 7200000, type: 'pomodoro' },
      { date: '2024-02-19', duration: 1800000, type: 'break' },
      { date: '2024-02-18', duration: 1800000, type: 'pomodoro' },
    ],
    byTask: [
      { taskId: 1, taskTitle: 'Finish report', duration: 7200000 },
      { taskId: 2, taskTitle: 'Team meeting', duration: 3600000 },
      { taskId: 3, taskTitle: 'Code review', duration: 1800000 },
    ],
    byType: {
      pomodoro: 7200000,
      break: 1800000,
      stopwatch: 3600000,
    },
  });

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

  const totalTime = stats.totalTime.pomodoro + stats.totalTime.break + stats.totalTime.stopwatch;

  return (
    <div className="stats-page px-4 md:px-8 py-6">
      <div className="stats__header mb-8 flex items-center justify-between">
        <h1 className="stats__title text-4xl">Statistics</h1>
        <Link to="/" className="btn btn-outline">
          Back to Home
        </Link>
      </div>

      <div className="stats__total mb-12">
        <h2 className="stats__section-title text-2xl mb-6">Total Time</h2>
        <div className="stats__cards grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card bg-base-200 shadow-xl">
            <div className="card-body items-center text-center">
              <h3 className="card-title text-accent text-lg">Pomodoro</h3>
              <p className="text-4xl font-bold">{formatTime(stats.totalTime.pomodoro)}</p>
            </div>
          </div>
          <div className="card bg-base-200 shadow-xl">
            <div className="card-body items-center text-center">
              <h3 className="card-title text-warning text-lg">Break</h3>
              <p className="text-4xl font-bold">{formatTime(stats.totalTime.break)}</p>
            </div>
          </div>
          <div className="card bg-base-200 shadow-xl">
            <div className="card-body items-center text-center">
              <h3 className="card-title text-info text-lg">Stopwatch</h3>
              <p className="text-4xl font-bold">{formatTime(stats.totalTime.stopwatch)}</p>
            </div>
          </div>
        </div>
        <div className="stats__total-all mt-8 bg-base-200 rounded-lg p-6 text-center">
          <p className="text-2xl">
            <strong>Total:</strong> {formatTime(totalTime)}
          </p>
        </div>
      </div>

      <div className="stats__by-day mb-12">
        <h2 className="stats__section-title text-2xl mb-6">Time by Day</h2>
        <div className="overflow-x-auto bg-base-200 rounded-lg">
          <table className="table">
            <thead>
              <tr>
                <th className="text-lg">Date</th>
                <th className="text-lg">Type</th>
                <th className="text-lg">Duration</th>
              </tr>
            </thead>
            <tbody>
              {stats.byDay.map((entry, index) => (
                <tr key={index}>
                  <td className="text-lg">{entry.date}</td>
                  <td>
                    <span
                      className={`badge ${
                        entry.type === 'pomodoro'
                          ? 'badge-accent'
                          : entry.type === 'break'
                          ? 'badge-warning'
                          : 'badge-info'
                      }`}
                    >
                      {entry.type}
                    </span>
                  </td>
                  <td className="text-lg">{formatTime(entry.duration)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="stats__by-task mb-12">
        <h2 className="stats__section-title text-2xl mb-6">Top Tasks by Time</h2>
        <div className="overflow-x-auto bg-base-200 rounded-lg">
          <table className="table">
            <thead>
              <tr>
                <th className="text-lg">Task</th>
                <th className="text-lg">Duration</th>
              </tr>
            </thead>
            <tbody>
              {stats.byTask.map((task, index) => (
                <tr key={index}>
                  <td className="text-lg">{task.taskTitle}</td>
                  <td className="text-lg">{formatTime(task.duration)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="stats__by-type">
        <h2 className="stats__section-title text-2xl mb-6">Time by Type</h2>
        <div className="stats__type-chart stats__cards grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card bg-accent/10 border-2 border-accent">
            <div className="card-body items-center text-center">
              <h3 className="card-title text-accent text-lg">Pomodoro</h3>
              <div className="stats__percentage w-full mt-4">
                <progress
                  className="progress progress-accent w-full h-4"
                  value={stats.byType.pomodoro}
                  max={totalTime}
                ></progress>
                <p className="text-lg mt-3">
                  {Math.round((stats.byType.pomodoro / totalTime) * 100)}%
                </p>
              </div>
              <p className="text-3xl font-bold mt-4">
                {formatTime(stats.byType.pomodoro)}
              </p>
            </div>
          </div>
          <div className="card bg-warning/10 border-2 border-warning">
            <div className="card-body items-center text-center">
              <h3 className="card-title text-warning text-lg">Break</h3>
              <div className="stats__percentage w-full mt-4">
                <progress
                  className="progress progress-warning w-full h-4"
                  value={stats.byType.break}
                  max={totalTime}
                ></progress>
                <p className="text-lg mt-3">
                  {Math.round((stats.byType.break / totalTime) * 100)}%
                </p>
              </div>
              <p className="text-3xl font-bold mt-4">
                {formatTime(stats.byType.break)}
              </p>
            </div>
          </div>
          <div className="card bg-info/10 border-2 border-info">
            <div className="card-body items-center text-center">
              <h3 className="card-title text-info text-lg">Stopwatch</h3>
              <div className="stats__percentage w-full mt-4">
                <progress
                  className="progress progress-info w-full h-4"
                  value={stats.byType.stopwatch}
                  max={totalTime}
                ></progress>
                <p className="text-lg mt-3">
                  {Math.round((stats.byType.stopwatch / totalTime) * 100)}%
                </p>
              </div>
              <p className="text-3xl font-bold mt-4">
                {formatTime(stats.byType.stopwatch)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
