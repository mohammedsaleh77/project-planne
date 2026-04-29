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
import { useState, useEffect } from 'react';

function AuthenticatedApp() {
  const { token } = useAuth();
  const { isDark } = useTheme();
  const { dir, language } = useLanguage();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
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
            <Route path="/invite/accept/:inviteId" element={<AcceptInvite />} />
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
        
        {/* Sidebar - Position changes based on dir */}
        <Sidebar onCollapseChange={setSidebarCollapsed} />
        
        {/* Main Content Area - Dynamic margin based on sidebar state and dir */}
        <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          dir === 'rtl' 
            ? (sidebarCollapsed ? 'mr-20' : 'mr-72')
            : (sidebarCollapsed ? 'ml-20' : 'ml-72')
        }`}>
          
          <Header sidebarCollapsed={sidebarCollapsed} />
          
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
              <Route path="/invite/accept/:inviteId" element={<AcceptInvite />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </div>
      </div>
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