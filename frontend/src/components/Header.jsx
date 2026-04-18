import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Bell, Plus, Sun, Moon, Check, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';
import Modal from './Modal';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../api/client';

export default function Header() {
  const [showModal, setShowModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const { logout, user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const dropdownRef = useRef(null);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data);
    } catch (error) { console.error(error); }
  }, []);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setShowNotifications(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => { clearInterval(interval); document.removeEventListener('mousedown', handleClickOutside); };
  }, [loadNotifications]);

  const markAsRead = async (id) => {
    try {
      await api.markNotificationRead(id);
      loadNotifications();
    } catch (error) { console.error(error); }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle2 className="text-green-500" size={16} />;
      case 'warning': return <AlertTriangle className="text-yellow-500" size={16} />;
      case 'error': return <AlertTriangle className="text-red-500" size={16} />;
      default: return <Info className="text-blue-500" size={16} />;
    }
  };

  return (
    <>
      <header className="h-20 flex items-center justify-between px-8 bg-transparent">
        <div className="relative w-96 hidden md:block">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search projects, tasks..."
            className="w-full bg-white dark:bg-[#1e293b] border-none rounded-[1.2rem] py-3 pl-12 pr-4 text-sm focus:ring-2 focus:ring-blue-500 shadow-sm dark:text-white outline-none transition-all"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-4">
          <button onClick={toggleTheme} className="p-3 rounded-2xl bg-white dark:bg-[#1e293b] text-slate-600 dark:text-yellow-400 shadow-sm hover:scale-110 transition-all">
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <div className="relative" ref={dropdownRef}>
            <button 
              className="p-3 rounded-2xl bg-white dark:bg-[#1e293b] text-slate-600 dark:text-slate-300 shadow-sm relative"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell size={20} />
              {notifications.some(n => !n.is_read) && <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-[#1e293b]" />}
            </button>
            
            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-[#1e293b] rounded-[1.5rem] shadow-2xl border border-slate-100 dark:border-slate-800 z-50 overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <h3 className="font-black text-sm dark:text-white">Notifications</h3>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="p-8 text-center text-slate-400 text-xs">No notifications yet</p>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className={`p-4 border-b border-slate-50 dark:border-slate-800/50 flex gap-3 ${!n.is_read ? 'bg-blue-50/50 dark:bg-blue-500/5' : ''}`}>
                        <div className="mt-1">{getIcon(n.type)}</div>
                        <div className="flex-1">
                          <p className="text-xs font-bold dark:text-slate-200">{n.message}</p>
                          <p className="text-[10px] text-slate-400 mt-1">{new Date(n.created_at).toLocaleDateString()}</p>
                        </div>
                        {!n.is_read && (
                          <button onClick={() => markAsRead(n.id)} className="text-blue-500 hover:bg-blue-100 p-1 rounded-full"><Check size={14} /></button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-[1.2rem] font-bold text-sm shadow-lg shadow-blue-500/20 transition-all active:scale-95"
            onClick={() => setShowModal(true)}
          >
            <Plus size={18} />
            New Project
          </button>
        </div>
      </header>
      {showModal && <Modal type="project" onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); window.dispatchEvent(new Event('project-created')); }} />}
    </>
  );
}