import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/hooks/useSettings';
import { SettingsIcon, HomeIcon, LogoutIcon } from '@/assets/icons';
import { ThemeSwitcher } from '@/components';
import { Logo } from '../assets/Logo';

export const ProtectedLayout = () => {
  const { user, handleLogout } = useAuth();
  const { theme, setTheme } = useSettings();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app flex flex-col min-h-screen max-w-screen-lg mx-auto p-2 sm:p-8 font-semibold">
      <header className="app__header flex flex-col sm:flex-row gap-4 justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <Logo />
          <h1 className="app__title text-red-400 text-3xl">Pomodoro</h1>
        </div>
        <div className="app__controls flex gap-3">
          {location.pathname !== '/' && (
            <Link to="/" className="app__control-btn btn btn-square">
              <HomeIcon />
            </Link>
          )}
          {location.pathname !== '/settings' && (
            <Link to="/settings" className="app__control-btn btn btn-square">
              <SettingsIcon />
            </Link>
          )}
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
