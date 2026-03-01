import { useEffect, useState } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from '@/router';
import { api } from '@/services/api';
import SettingsContext from '@/context/SettingsContext';
import AuthContext from '@/context/AuthContext';
import { TimerProvider } from '@/context/TimerContext';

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
      const userData = await api.checkSession();
      setUser(userData);
    } catch (error) {
      setUser(null);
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
    <AuthContext.Provider value={{ user, setUser, handleLogin, handleLogout }}>
      <TimerProvider>
        <SettingsContext.Provider
          value={{
            showSettings,
            setShowSettings,
            sessionMinutes,
            setSessionMinutes,
            breakMinutes,
          setBreakMinutes,
            theme,
          setTheme,
        }}
        >
          <RouterProvider router={router} />
        </SettingsContext.Provider>
      </TimerProvider>
    </AuthContext.Provider>
  );
};

export default App;
