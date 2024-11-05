import { useEffect, useState } from 'react';
import { Timer } from '@/components/Timer';
import { Todo } from '@/components/Todo';
import { Settings } from '@/components/Settings';
import { SettingsIcon } from '@/assets/icons/SettingsIcon';
import { HomeIcon } from '@/assets/icons/HomeIcon';
import { LogoutIcon } from '@/assets/icons/LogoutIcon';
import { ThemeSwitcher } from '@/components/Theme-switcher';
import { Auth } from '@/components/Auth';
import { api } from '@/services/api';
import SettingsContext from '@/context/SettingsContext';
import AuthContext from '@/context/AuthContext';

const App = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState('dark');
  const [showSettings, setShowSettings] = useState(false);
  const [sessionMinutes, setSessionMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);

  useEffect(() => {
    checkSession();
  }, []);

  useEffect(() => {
    document.querySelector('html').setAttribute('data-theme', theme);
  }, [theme]);

  const checkSession = async () => {
    try {
      const response = await api.checkSession();
      if (response) {
        setUser(response);
      }
    } catch (error) {
      console.error('Session check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
      setUser(null);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (loading) {
    return <div className="loading loading-spinner loading-lg"></div>;
  }

  return (
    <AuthContext.Provider value={{ user, setUser, handleLogout }}>
      <div className="app flex flex-col min-h-screen max-w-screen-lg mx-auto p-2 sm:p-8 font-semibold">
        <header className="app__header flex flex-col sm:flex-row gap-4 justify-between items-center mb-8">
          <h1 className="app__title text-red-400 text-3xl">Pomodoro</h1>
          <div className="app__controls flex gap-3">
            {user && (
              <button
                onClick={() => setShowSettings(false)}
                className="app__control-btn btn btn-square"
              >
                <HomeIcon />
              </button>
            )}
            {user && (
              <button
                onClick={() => setShowSettings(true)}
                className="app__control-btn btn btn-square"
              >
                <SettingsIcon />
              </button>
            )}
            <ThemeSwitcher
              theme={theme}
              setTheme={setTheme}
              className="app__control-btn btn btn-square"
            />
            {user && (
              <button
                onClick={handleLogout}
                className="app__control-btn btn btn-square text-red-400"
                title="Logout"
              >
                <LogoutIcon />
              </button>
            )}
          </div>
        </header>
        <main className="app__content flex-1 h-full flex flex-col">
          <SettingsContext.Provider
            value={{
              showSettings,
              setShowSettings,
              sessionMinutes,
              setSessionMinutes,
              breakMinutes,
              setBreakMinutes,
            }}
          >
            {(() => {
              switch (true) {
                case !user:
                  return <Auth onLogin={handleLogin} />;
                case showSettings:
                  return <Settings />;
                default:
                  return (
                    <div className="app__content-inner flex flex-col justify-center gap-4 md:gap-8 md:flex-row">
                      <Timer />
                      <Todo />
                    </div>
                  );
              }
            })()}
          </SettingsContext.Provider>
        </main>
      </div>
    </AuthContext.Provider>
  );
};

export default App;
