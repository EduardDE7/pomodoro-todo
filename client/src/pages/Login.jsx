import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';

export const Login = () => {
  const navigate = useNavigate();
  const { handleLogin } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleGuestLogin = async () => {
    setError('');
    setLoading(true);

    try {
      const response = await api.guestLogin();
      handleLogin(response);
      navigate('/');
    } catch (error) {
      setError(error.message || 'Guest login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.login(formData);
      handleLogin(response);
      navigate('/');
    } catch (error) {
      setError(error.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-form-wrapper flex-1 flex flex-col justify-center items-center">
      <div className="auth-form p-4 md:p-6 w-full max-w-[600px] border shadow-sm border-gray-400/30 rounded-xl">
        <h2 className="text-2xl mb-6">Login</h2>
        {error && <div className="alert alert-error mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            className="input input-bordered"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
            className="input input-bordered"
            required
          />
          <button
            type="submit"
            className={`btn btn-primary ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            Login
          </button>
        </form>
        <div className="divider">OR</div>
        <button
          onClick={handleGuestLogin}
          className={`btn btn-outline btn-secondary w-full ${
            loading ? 'loading' : ''
          }`}
          disabled={loading}
        >
          Continue as Guest
        </button>
        <Link to="/register" className="btn btn-link mt-4">
          Need an account? Register
        </Link>
      </div>
    </div>
  );
};
