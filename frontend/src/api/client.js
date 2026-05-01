const BASE_URL = '/api';

export const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  localStorage.removeItem('email');
  localStorage.removeItem('activeWorkspace');
  window.location.href = '/login';
}

async function request(path, options = {}, isRetry = false) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    let res = await fetch(`${BASE_URL}${path}`, {
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
        ...options.headers 
      },
      ...options,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (res.status === 401 && !isRetry) {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const refreshRes = await fetch(`${BASE_URL}/token/refresh/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh: refreshToken })
          });
          
          if (refreshRes.ok) {
            const data = await refreshRes.json();
            localStorage.setItem('token', data.access);
            if (data.refresh) {
              localStorage.setItem('refreshToken', data.refresh);
            }
            return request(path, options, true);
          } else {
            logout();
          }
        } catch (err) {
          logout();
        }
      } else {
        logout();
      }
    }

    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(error.error || error.detail || `Request failed (${res.status})`);
    }

    if (res.status === 204) return {};
    const text = await res.text();
    if (!text) return {};

    const data = JSON.parse(text);

    // ✅ Auto-unwrap paginated responses so existing code stays intact.
    // DRF Pagination returns: { count, next, previous, results: [...] }
    if (data && typeof data === 'object' && Array.isArray(data.results) &&
        'count' in data && ('next' in data || 'previous' in data)) {
      return data.results;
    }

    return data;

  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please check your connection and try again.');
    }
    throw err;
  }
}

/**
 * ✅ Use this when you explicitly need pagination metadata
 * (count, next, previous, results) — e.g. for "Load More" buttons.
 */
async function requestPaginated(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
        ...options.headers,
      },
      ...options,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(error.error || error.detail || `Request failed (${res.status})`);
    }
    if (res.status === 204) return { results: [], count: 0, next: null, previous: null };
    return res.json();
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') throw new Error('Request timed out.');
    throw err;
  }
}


/** Helper: get the active workspace ID from localStorage */
function getActiveWorkspaceId() {
  try {
    const ws = JSON.parse(localStorage.getItem('activeWorkspace'));
    return ws?.id || null;
  } catch {
    return null;
  }
}

export const api = {
  // ============== Workspaces ==============
  getWorkspaces: () => request('/workspaces'),
  getWorkspace: (id) => request(`/workspaces/${id}`),
  createWorkspace: (data) => request('/workspaces', { method: 'POST', body: data }),
  updateWorkspace: (id, data) => request(`/workspaces/${id}`, { method: 'PATCH', body: data }),
  deleteWorkspace: (id) => request(`/workspaces/${id}`, { method: 'DELETE' }),

  // Projects (workspace-aware)
  getProjects: (workspaceId) => {
    const wsId = workspaceId || getActiveWorkspaceId();
    const query = wsId ? `?workspaceId=${wsId}` : '';
    return request(`/projects${query}`);
  },
  getProject: (id) => request(`/projects/${id}`),
  createProject: (data) => {
    const wsId = data.workspace || getActiveWorkspaceId();
    return request('/projects', { method: 'POST', body: { ...data, workspace: wsId } });
  },
  updateProject: (id, data) => request(`/projects/${id}`, { method: 'PUT', body: data }),
  deleteProject: (id) => request(`/projects/${id}`, { method: 'DELETE' }),

  // Tasks
  getTasks: (projectId) => request(`/tasks${projectId ? `?projectId=${projectId}` : ''}`),
  createTask: (data) => request('/tasks', { method: 'POST', body: data }),
  updateTask: (id, data) => request(`/tasks/${id}`, { method: 'PUT', body: data }),
  patchTask: (id, data) => request(`/tasks/${id}`, { method: 'PATCH', body: data }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),

  // Users
  getUsers: () => request('/users'),
  createUser: (data) => request('/users', { method: 'POST', body: data }),

  // Notifications
  getNotifications: () => request('/notifications'),
  markAllNotificationsRead: () => request('/notifications/mark-read', { method: 'POST' }),
  markNotificationRead: (id) => request(`/notifications/${id}`, { method: 'PATCH', body: { is_read: true } }),

  // Analytics (workspace-aware)
  getDashboard: (workspaceId) => {
    const wsId = workspaceId || getActiveWorkspaceId();
    const query = wsId ? `?workspaceId=${wsId}` : '';
    return request(`/analytics/dashboard${query}`);
  },
  getWorkspaceAnalytics: (workspaceId) => {
    const wsId = workspaceId || getActiveWorkspaceId();
    const query = wsId ? `?workspaceId=${wsId}` : '';
    return request(`/analytics/workspace${query}`);
  },

  // AI
  generatePlan: (data) => request('/ai/plan', { method: 'POST', body: data }),
  savePlan: (data) => request('/ai/save-plan', { method: 'POST', body: data }),

  // ============== Team Management (General) ==============
  getTeamMembers: () => request('/team/members'),
  getPendingInvites: () => request('/team/invites'),
  sendInvite: (data) => request('/team/invite', { method: 'POST', body: data }),
  cancelInvite: (inviteId) => request(`/team/invite/${inviteId}`, { method: 'DELETE' }),
  resendInvite: (inviteId) => request(`/team/invite/${inviteId}/resend`, { method: 'POST' }),
  removeTeamMember: (memberId, workspaceId) => request(`/team/members/${memberId}${workspaceId ? `?workspaceId=${workspaceId}` : ''}`, { method: 'DELETE' }),
  updateMemberRole: (memberId, role, workspaceId) => request(`/team/members/${memberId}/role${workspaceId ? `?workspaceId=${workspaceId}` : ''}`, { method: 'PATCH', body: { role } }),

  // ============== Project Member APIs ==============
  getProjectMembers: (projectId) => request(`/projects/${projectId}/members`),
  addProjectMember: (projectId, userId, role) => request(`/projects/${projectId}/members/add`, { method: 'POST', body: { user_id: userId, role } }),
  removeProjectMember: (projectId, userId) => request(`/projects/${projectId}/members/${userId}`, { method: 'DELETE' }),
  updateProjectMemberRole: (projectId, userId, role) => request(`/projects/${projectId}/members/${userId}/role`, { method: 'PATCH', body: { role } }),
  getInvitePreview: (inviteId) => request(`/invite/accept/${inviteId}`),        // GET — preview only
  acceptInvite: (inviteId) => request(`/invite/accept/${inviteId}`, { method: 'POST' }), // POST — actual accept

  // ============== Profile & Settings APIs ==============
  getCurrentUser: () => request('/users/me'),
  updateProfile: (data) => request('/users/profile', { method: 'PUT', body: data }),
  updatePassword: (data) => request('/users/change-password', { method: 'POST', body: data }),
  updateAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    
    const token = localStorage.getItem('token');
    return fetch(`${BASE_URL}/users/avatar`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    }).then(async res => {
      if (!res.ok) {
        const error = await res.json().catch(() => ({ error: 'Failed to update avatar' }));
        throw new Error(error.error || error.message || 'Failed to update avatar');
      }
      return res.json();
    });
  },
};