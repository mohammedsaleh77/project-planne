import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, FolderKanban, GanttChartSquare,
  BarChart2, Sparkles, Users, LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'dashboard', color: 'from-blue-500 to-blue-600' },
  { to: '/projects', icon: FolderKanban, label: 'projects', color: 'from-purple-500 to-purple-600' },
  { to: '/gantt', icon: GanttChartSquare, label: 'ganttChart', color: 'from-green-500 to-green-600' },
  { to: '/analytics', icon: BarChart2, label: 'analytics', color: 'from-orange-500 to-orange-600' },
  { to: '/ai-planner', icon: Sparkles, label: 'aiPlanner', color: 'from-pink-500 to-pink-600' },
  { to: '/team', icon: Users, label: 'team', color: 'from-cyan-500 to-cyan-600' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { isDark } = useTheme();
  const { t, dir } = useLanguage();

  const displayName = user?.email || user || 'User';
  const initials = typeof displayName === 'string' ? displayName.slice(0, 2).toUpperCase() : 'U';

  return (
    <motion.aside 
      initial={{ x: dir === 'rtl' ? 300 : -300 }}
      animate={{ x: 0 }}
      className="w-72 hidden lg:flex flex-col bg-white/80 dark:bg-[#1e293b]/60 backdrop-blur-xl border-r border-slate-200/50 dark:border-slate-800/50 shadow-xl transition-all duration-300"
    >
      {/* Logo */}
      <div className={`flex items-center gap-3 px-6 py-8 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
        <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary-500/30">
          <span className="font-black text-xl">P</span>
        </div>
        <span className="font-black text-xl tracking-tighter dark:text-white">
          Project<span className="text-primary-600">Planner</span>
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6">
        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] px-4 mb-6">
          {t('menu') || 'MENU'}
        </p>
        <div className="space-y-2">
          {navItems.map(({ to, icon: Icon, label, color }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `
                flex items-center gap-4 px-4 py-3 rounded-2xl font-bold text-sm transition-all duration-300
                ${isActive 
                  ? `bg-gradient-to-r ${color} text-white shadow-lg scale-[1.02]` 
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:translate-x-1'
                }
                ${dir === 'rtl' ? 'flex-row-reverse' : ''}
              `}
            >
              <Icon size={20} className={!NavLink ? `text-${color.split('-')[1]}-500` : 'text-white'} />
              <span>{t(label)}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800/50">
        <div className={`flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/30 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-black dark:text-white truncate">{displayName}</p>
            <p className="text-[10px] font-bold text-green-500 uppercase tracking-wider">{t('online')}</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className={`flex items-center gap-4 px-4 py-3 w-full rounded-2xl font-bold text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all mt-3 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}
        >
          <LogOut size={20} />
          {t('signOut')}
        </button>
      </div>
    </motion.aside>
  );
}