import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import GanttChart from './pages/GanttChart';
import Analytics from './pages/Analytics';
import AIPlanner from './pages/AIPlanner';
import Team from './pages/Team';
import Login from './pages/Login';
import Register from './pages/Register';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import Settings from './pages/Settings';
import WorkspaceSettings from './pages/WorkspaceSettings';
import AcceptInvite from './pages/AcceptInvite';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import { useNotifications } from './hooks/useNotifications';
import { useState, useEffect, useCallback, useRef } from 'react';

function AuthenticatedApp() {
  const { token } = useAuth();
  const { isDark } = useTheme();
  const { dir, language } = useLanguage();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // ✅ Toast notification state for WebSocket notifications
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const handleNotification = useCallback((notif) => {
    setToast(notif);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 5000);
  }, []);

  // ✅ Connect WebSocket only when user is logged in
  const { unreadCount, isConnected } = useNotifications(
    token ? handleNotification : null
  );

  // تحديث اتجاه الصفحة عند تغيير اللغة
  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
  }, [dir, language]);
  
  if (!token) {
    return (
      <div className={isDark ? 'dark' : ''} dir={dir}>
        <div className="min-h-screen bg-slate-100 dark:bg-[#0f172a]">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            {/* Both URL formats supported for invite links */}
            <Route path="/invite/accept/:inviteId" element={<AcceptInvite />} />
            <Route path="/accept-invite/:inviteId" element={<AcceptInvite />} />
            {/* Password Reset (public pages) */}
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:uid/:token" element={<ResetPassword />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </div>
    );
  }

  const sidebarWidth = sidebarCollapsed ? 'w-20' : 'w-72';

  return (
    <div className={isDark ? 'dark' : ''} dir={dir}>
      <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-[#0f172a] dark:to-[#0b1120]">
        
        {/* Sidebar */}
        <Sidebar onCollapseChange={setSidebarCollapsed} />
        
        {/* Main Content Area */}
        <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          dir === 'rtl' 
            ? (sidebarCollapsed ? 'mr-20' : 'mr-72')
            : (sidebarCollapsed ? 'ml-20' : 'ml-72')
        }`}>
          
          <Header sidebarCollapsed={sidebarCollapsed} wsUnreadCount={unreadCount} wsConnected={isConnected} />
          
          <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-6">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:id" element={<ProjectDetail />} />
              <Route path="/gantt" element={<GanttChart />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/ai-planner" element={<AIPlanner />} />
              <Route path="/team" element={<Team />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/workspace-settings" element={<WorkspaceSettings />} />
              {/* Invite acceptance — works for both logged-in and logged-out users */}
              <Route path="/invite/accept/:inviteId" element={<AcceptInvite />} />
              <Route path="/accept-invite/:inviteId" element={<AcceptInvite />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </div>
      </div>

      {/* ✅ Real-time WebSocket Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 z-50 max-w-sm w-full shadow-2xl rounded-2xl p-4 flex items-start gap-3 border backdrop-blur-xl transition-all duration-500 animate-slide-in
            ${ dir === 'rtl' ? 'left-6' : 'right-6' }
            ${ toast.notification_type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-900/40 border-emerald-200 dark:border-emerald-500/30'
                : toast.notification_type === 'error'
                ? 'bg-red-50 dark:bg-red-900/40 border-red-200 dark:border-red-500/30'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
        >
          <div className={`w-2.5 h-2.5 rounded-full mt-1 shrink-0
            ${ toast.notification_type === 'success' ? 'bg-emerald-500'
              : toast.notification_type === 'error' ? 'bg-red-500' : 'bg-blue-500' }`}
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-800 dark:text-white">{toast.content}</p>
            {toast.entity_type && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 capitalize">{toast.entity_type}</p>
            )}
          </div>
          <button
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-white text-lg leading-none shrink-0"
          >&times;</button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AuthProvider>
            <AuthenticatedApp />
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </LanguageProvider>
  );
}