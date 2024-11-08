import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/hooks/useSettings';
import { SettingsIcon, HomeIcon, LogoutIcon } from '@/assets/icons';
import { ThemeSwitcher } from '@/components';

export const ProtectedLayout = () => {
  const navigate = useNavigate();
  const { user, handleLogout } = useAuth();
  const { theme, setTheme } = useSettings();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app flex flex-col min-h-screen max-w-screen-lg mx-auto p-2 sm:p-8 font-semibold">
      <header className="app__header flex flex-col sm:flex-row gap-4 justify-between items-center mb-8">
        <h1 className="app__title text-red-400 text-3xl">Pomodoro</h1>
        <div className="app__controls flex gap-3">
          <button
            onClick={() => navigate('/')}
            className="app__control-btn btn btn-square"
          >
            <HomeIcon />
          </button>
          <button
            onClick={() => navigate('/settings')}
            className="app__control-btn btn btn-square"
          >
            <SettingsIcon />
          </button>
          <ThemeSwitcher
            theme={theme}
            setTheme={setTheme}
            className="app__control-btn btn btn-square"
          />
          <button
            onClick={handleLogout}
            className="app__control-btn btn btn-square text-red-400"
            title="Logout"
          >
            <LogoutIcon />
          </button>
        </div>
      </header>
      <Outlet />
    </div>
  );
};
