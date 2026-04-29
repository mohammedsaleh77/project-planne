import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (e) {
      return null;
    }
  });
  const [activeWorkspace, setActiveWorkspace] = useState(() => {
    const saved = localStorage.getItem('activeWorkspace');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const [workspaces, setWorkspaces] = useState([]);

  const refreshUser = useCallback(async (authToken) => {
    const currentToken = authToken || token;
    if (!currentToken) return;

    try {
      const res = await fetch('/api/users/me', {
        headers: {
          'Authorization': `Bearer ${currentToken}`
        }
      });
      if (res.ok) {
        const userData = await res.json();
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
      }
    } catch (error) {
      console.error('Failed to refresh user profile:', error);
    }
  }, [token]);

  const fetchWorkspaces = useCallback(async (authToken) => {
    const currentToken = authToken || token;
    if (!currentToken) return;

    try {
      const res = await fetch('/api/workspaces', {
        headers: {
          'Authorization': `Bearer ${currentToken}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setWorkspaces(data);

        // If no active workspace is set, use the first one
        if (!activeWorkspace && data.length > 0) {
          setActiveWorkspace(data[0]);
          localStorage.setItem('activeWorkspace', JSON.stringify(data[0]));
        }
      }
    } catch (error) {
      console.error('Failed to fetch workspaces:', error);
    }
  }, [token, activeWorkspace]);

  useEffect(() => {
    if (token) {
      refreshUser();
      fetchWorkspaces();
    }
  }, [token, refreshUser, fetchWorkspaces]);

  const switchWorkspace = (workspace) => {
    setActiveWorkspace(workspace);
    localStorage.setItem('activeWorkspace', JSON.stringify(workspace));
  };

  const login = async (email, password) => {
    const res = await fetch('/api/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (res.ok) {
      const data = await res.json();
      localStorage.setItem('token', data.access);
      localStorage.setItem('refreshToken', data.refresh);
      setToken(data.access);
      
      // Fetch full profile and workspaces immediately
      await refreshUser(data.access);
      await fetchWorkspaces(data.access);

      // Handle pending invite (redirect to accept page so user sees success)
      const pendingInvite = localStorage.getItem('pendingInvite');
      if (pendingInvite) {
        localStorage.removeItem('pendingInvite');
        window.location.href = `/invite/accept/${pendingInvite}`;
        return true;
      }

      return true;
    } else {
      throw new Error('Invalid credentials');
    }
  };

  const register = async (name, email, password) => {
    const res = await fetch('/api/register/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.detail || errorData.error || 'registrationFailed');
    }
    
    await login(email, password);
  };

  const updateUser = (newData) => {
    setUser(prev => {
      const updated = { ...prev, ...newData };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('activeWorkspace');
    setToken(null);
    setUser(null);
    setActiveWorkspace(null);
    setWorkspaces([]);
  };

  return (
    <AuthContext.Provider value={{ 
      token, user, login, register, logout, updateUser, refreshUser,
      activeWorkspace, workspaces, switchWorkspace, fetchWorkspaces
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
