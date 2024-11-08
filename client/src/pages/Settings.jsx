import { useNavigate } from 'react-router-dom';
import { BackIcon } from '@/assets/icons';
import { useSettings } from '@/hooks/useSettings';

export const Settings = () => {
  const navigate = useNavigate();
  const { sessionMinutes, setSessionMinutes, breakMinutes, setBreakMinutes } =
    useSettings();

  return (
    <div className="settings w-full p-4 md:p-6 border shadow-sm border-gray-400/30 rounded-xl">
      <h2 className="settings__title text-2xl mb-6">Settings</h2>
      <div className="settings__controls flex flex-col sm:flex-row gap-5 sm:gap-14 justify-center mb-8">
        <div className="settings__session flex flex-col gap-4 w-full">
          <label>Session: ({sessionMinutes}:00)</label>
          <input
            type="range"
            min={1}
            max={120}
            value={sessionMinutes}
            onChange={(e) => setSessionMinutes(e.target.value)}
            className="range range-success"
          />
        </div>
        <div className="settings__break flex flex-col gap-4 w-full">
          <label>Break: ({breakMinutes}:00)</label>
          <input
            type="range"
            min={1}
            max={30}
            value={breakMinutes}
            onChange={(e) => setBreakMinutes(e.target.value)}
            className="range range-warning"
          />
        </div>
      </div>
      <button
        onClick={() => navigate('/')}
        className="settings__back-btn btn btn-outline btn-secondary"
      >
        <BackIcon />
        Back
      </button>
    </div>
  );
};
