const API_URL = import.meta.env.VITE_API_URL;

const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Network response was not ok');
  }
  return response.json();
};

export const api = {
  // Auth
  async login(credentials) {
    const response = await fetch(`${API_URL}/auth/login.php`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });
    return handleResponse(response);
  },

  async register(userData) {
    const response = await fetch(`${API_URL}/auth/register.php`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    return handleResponse(response);
  },

  async guestLogin() {
    const response = await fetch(`${API_URL}/auth/guest-login.php`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return handleResponse(response);
  },

  // Tasks
  async getTasks(userId, isGuest = false) {
    const response = await fetch(
      `${API_URL}/tasks?userId=${userId}&isGuest=${isGuest}`,
      {
        credentials: 'include',
      },
    );
    return handleResponse(response);
  },

  async createTask(taskData) {
    const response = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(taskData),
    });
    return handleResponse(response);
  },

  async updateTask(taskId, taskData, userId) {
    const response = await fetch(
      `${API_URL}/tasks/${taskId}?userId=${userId}`,
      {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskData),
      },
    );
    return handleResponse(response);
  },

  async deleteTask(taskId, userId) {
    const response = await fetch(
      `${API_URL}/tasks/${taskId}?userId=${userId}`,
      {
        method: 'DELETE',
        credentials: 'include',
      },
    );
    return handleResponse(response);
  },

  async logout() {
    const response = await fetch(`${API_URL}/auth/logout.php`, {
      method: 'POST',
      credentials: 'include',
    });
    return handleResponse(response);
  },

  async checkSession() {
    try {
      // Temporary mock for phase 2 testing until Auth module is built
      return {
        status: 'success',
        user: { id: 1, is_guest: true, username: 'guest' },
      };

      /*
      const response = await fetch(`${API_URL}/auth/check-session.php`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Session check failed');
      }

      return await response.json();
      */
    } catch (error) {
      throw error;
    }
  },

  async deleteGuestUser() {
    const response = await fetch(`${API_URL}/auth/delete-guest.php`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete guest user');
    }

    return response.json();
  },
};
