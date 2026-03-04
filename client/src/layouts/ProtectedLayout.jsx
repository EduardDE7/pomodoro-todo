import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/hooks/useSettings';
import { SettingsIcon, HomeIcon, LogoutIcon, StatsIcon } from '@/assets/icons';
import { ThemeSwitcher } from '@/components';
import { Logo } from '../assets/Logo';
import { api } from '@/services/api';
import { useState } from 'react';
import { Confirm } from '../components/Confirm';

export const ProtectedLayout = () => {
  const { user, handleLogout } = useAuth();
  const { theme, setTheme } = useSettings();
  const location = useLocation();

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  console.log(user);

  const handleLogoutClick = () => {
    if (user.is_guest) {
      setIsConfirmOpen(true);
    } else {
      handleLogout();
    }
  };

  const handleConfirmLogout = async () => {
    try {
      await api.deleteGuestUser();
      handleLogout();
    } catch (error) {
      console.error('Failed to delete guest user:', error);
    }
    setIsConfirmOpen(false);
  };

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app flex flex-col min-h-screen w-full p-2 sm:p-6 md:p-8 font-semibold">
      <header className="app__header flex flex-col sm:flex-row gap-4 justify-between items-center mb-8">
        <div className="flex items-center gap-2">
          <Logo />
          <h1 className="app__title text-red-400 text-3xl">Pomodoro</h1>
          {user.is_guest && <span className="badge badge-warning">Guest</span>}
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
          {location.pathname !== '/stats' && (
            <Link
              to="/stats"
              className="app__control-btn btn btn-square"
              title="Statistics"
            >
              <StatsIcon />
            </Link>
          )}
          <ThemeSwitcher
            theme={theme}
            setTheme={setTheme}
            className="app__control-btn btn btn-square"
          />
          <button
            onClick={handleLogoutClick}
            className="app__control-btn btn btn-square text-red-400"
            title={user.is_guest ? 'Exit Guest Mode' : 'Logout'}
          >
            <LogoutIcon />
          </button>
        </div>
      </header>
      <Outlet />
      <Confirm
        message="Exiting guest mode will delete all your data. Continue?"
        isOpen={isConfirmOpen}
        onConfirm={handleConfirmLogout}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </div>
  );
};
