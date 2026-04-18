import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, FolderKanban, GanttChartSquare,
  BarChart2, Sparkles, Users, LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', color: 'text-blue-500' },
  { to: '/projects', icon: FolderKanban, label: 'Projects', color: 'text-purple-500' },
  { to: '/gantt', icon: GanttChartSquare, label: 'Gantt Chart', color: 'text-green-500' },
  { to: '/analytics', icon: BarChart2, label: 'Analytics', color: 'text-orange-500' },
  { to: '/ai-planner', icon: Sparkles, label: 'AI Planner', color: 'text-pink-500' },
  { to: '/team', icon: Users, label: 'Team', color: 'text-cyan-500' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { isDark } = useTheme();

  const displayName = user?.email || user || 'User';
  const initials = typeof displayName === 'string' ? displayName.slice(0, 2).toUpperCase() : 'U';

  return (
    <aside className="w-72 hidden lg:flex flex-col bg-white dark:bg-[#1e293b]/40 backdrop-blur-xl border-r border-slate-100 dark:border-slate-800/50 p-6 transition-all duration-300">
      <div className="flex items-center gap-3 px-2 mb-12">
        <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
          <span className="font-black text-xl italic">A</span>
        </div>
        <span className="font-black text-xl tracking-tighter dark:text-white italic uppercase">
          Project<span className="text-blue-600">Planner</span>
        </span>
      </div>

      <nav className="flex-1 space-y-2">
        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] px-4 mb-4">Menu</p>
        {navItems.map(({ to, icon: Icon, label, color }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `
              flex items-center gap-4 px-4 py-4 rounded-[1.8rem] font-bold text-sm transition-all duration-200
              ${isActive 
                ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20 scale-[1.02]' 
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'}
            `}
          >
            <Icon size={20} className={color} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-slate-100 dark:border-slate-800/50">
        <div className="flex items-center gap-3 p-2 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold shadow-md">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-black dark:text-white truncate">{displayName}</p>
            <p className="text-[10px] font-bold text-green-500 uppercase tracking-wider">Online</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="flex items-center gap-4 px-4 py-4 w-full rounded-[1.5rem] font-bold text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
        >
          <LogOut size={20} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}