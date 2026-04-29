import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, FolderKanban, BarChart3, Settings, 
  Sparkles, Users, GanttChart, LogOut, Moon, Sun, Languages, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import WorkspaceSelector from './WorkspaceSelector';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'dashboard', color: 'from-blue-500 to-blue-600' },
  { to: '/projects', icon: FolderKanban, label: 'projects', color: 'from-purple-500 to-purple-600' },
  { to: '/gantt', icon: GanttChart, label: 'ganttChart', color: 'from-green-500 to-green-600' },
  { to: '/analytics', icon: BarChart3, label: 'analytics', color: 'from-orange-500 to-orange-600' },
  { to: '/ai-planner', icon: Sparkles, label: 'aiPlanner', color: 'from-pink-500 to-pink-600' },
  { to: '/team', icon: Users, label: 'team', color: 'from-cyan-500 to-cyan-600' },
  { to: '/settings', icon: Settings, label: 'settings', color: 'from-slate-500 to-slate-600' },
];

export default function Sidebar({ onCollapseChange }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { language, toggleLanguage, t, dir } = useLanguage();
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    onCollapseChange?.(isCollapsed);
  }, [isCollapsed, onCollapseChange]);

  const displayName = user?.name || user?.email || 'User';
  const userRole = user?.role || 'Member';
  const avatarUrl = user?.avatar || null;
  const initials = displayName.slice(0, 2).toUpperCase();

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  // تحديد أيقونة الطي/التوسيع المناسبة حسب اللغة وحالة الطي
  const getCollapseIcon = () => {
    if (dir === 'rtl') {
      // في اللغة العربية
      return isCollapsed ? <ChevronLeft size={18} /> : <ChevronRight size={18} />;
    } else {
      // في اللغة الإنجليزية
      return isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />;
    }
  };

  return (
    <motion.aside 
      initial={{ x: dir === 'rtl' ? 300 : -300 }}
      animate={{ x: 0 }}
      className={`fixed ${dir === 'rtl' ? 'right-0' : 'left-0'} top-0 h-full z-40 transition-all duration-300 ${
        isCollapsed ? 'w-20' : 'w-72'
      }`}
    >
      <div className="h-full bg-white/80 dark:bg-[#0f172a]/80 backdrop-blur-xl border-r border-white/30 dark:border-slate-800/50 shadow-2xl flex flex-col">
        
        {/* Logo Section */}
        <div className="flex items-center gap-3 p-5 border-b border-slate-100 dark:border-slate-800/50 justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary-500/30">
              <span className="font-black text-lg">P</span>
            </div>
            {!isCollapsed && (
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-black text-lg tracking-tighter dark:text-white"
              >
                Project<span className="text-primary-600">Planner</span>
              </motion.span>
            )}
          </div>
          <button
            onClick={toggleCollapse}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            title={isCollapsed ? (dir === 'rtl' ? 'توسيع' : 'Expand') : (dir === 'rtl' ? 'طي' : 'Collapse')}
          >
            {getCollapseIcon()}
          </button>
        </div>

        {/* Workspace Selector */}
        <WorkspaceSelector isCollapsed={isCollapsed} />

        {/* Navigation */}
        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          {!isCollapsed && (
            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] px-3 mb-4">
              {t('menu') || 'MENU'}
            </p>
          )}
          
          {navItems.map(({ to, icon: Icon, label, color }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200
                ${isActive 
                  ? `bg-gradient-to-r ${color} text-white shadow-lg shadow-primary-500/20 scale-[1.02]` 
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                }
                ${isCollapsed ? 'justify-center' : ''}
              `}
              title={isCollapsed ? t(label) : undefined}
            >
              <Icon size={20} />
              {!isCollapsed && <span>{t(label)}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User Section */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800/50">
          <div className={`flex items-center gap-3 p-2 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 ${isCollapsed ? 'justify-center' : ''}`}>
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md cursor-pointer">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={displayName} className="w-full h-full rounded-xl object-cover" />
                ) : (
                  initials
                )}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-800" />
            </div>
            
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black dark:text-white truncate">{displayName}</p>
                <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">{userRole}</p>
              </div>
            )}
          </div>

          {/* Actions */}
          {!isCollapsed ? (
            <div className="flex gap-2 mt-3">
              <button
                onClick={toggleLanguage}
                className="flex-1 p-2 rounded-xl bg-slate-100 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex items-center justify-center gap-2"
                title={language === 'en' ? 'العربية' : 'English'}
              >
                <Languages size={16} />
                <span className="text-xs font-medium">{language === 'en' ? 'عربي' : 'EN'}</span>
              </button>
              
              <button
                onClick={toggleTheme}
                className="flex-1 p-2 rounded-xl bg-slate-100 dark:bg-slate-800/50 text-slate-600 dark:text-yellow-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex items-center justify-center gap-2"
              >
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
                <span className="text-xs font-medium">{isDark ? t('light') || 'Light' : t('dark') || 'Dark'}</span>
              </button>
              
              <button
                onClick={logout}
                className="p-2 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-500 hover:bg-red-100 dark:hover:bg-red-500/20 transition-all"
                title={t('signOut')}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2 mt-3">
              <button
                onClick={toggleLanguage}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex justify-center"
                title={language === 'en' ? 'العربية' : 'English'}
              >
                <Languages size={18} />
              </button>
              
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800/50 text-slate-600 dark:text-yellow-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex justify-center"
              >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              
              <button
                onClick={logout}
                className="p-2 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-500 hover:bg-red-100 dark:hover:bg-red-500/20 transition-all flex justify-center"
                title={t('signOut')}
              >
                <LogOut size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.aside>
  );
}