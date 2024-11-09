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
  async getTasks(userId) {
    const response = await fetch(
      `${API_URL}/tasks/read.php?user_id=${userId}`,
      {
        credentials: 'include',
      }
    );
    return handleResponse(response);
  },

  async createTask(taskData) {
    const response = await fetch(`${API_URL}/tasks/create.php`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(taskData),
    });
    return handleResponse(response);
  },

  async updateTask(taskId, taskData) {
    const response = await fetch(`${API_URL}/tasks/update.php`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: taskId,
        ...taskData,
      }),
    });
    return handleResponse(response);
  },

  async deleteTask(taskId) {
    const response = await fetch(`${API_URL}/tasks/delete.php?id=${taskId}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    return handleResponse(response);
  },

  async updateTaskPosition(taskId, position) {
    const response = await fetch(`${API_URL}/tasks/update-position.php`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: taskId, position }),
    });
    return handleResponse(response);
  },

  async toggleTaskFocus(taskId, focused) {
    const response = await fetch(`${API_URL}/tasks/toggle-focus.php`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: taskId, focused }),
    });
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
      const response = await fetch(`${API_URL}/auth/check-session.php`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Session check failed');
      }

      return await response.json();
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
