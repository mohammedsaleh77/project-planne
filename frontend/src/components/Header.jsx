import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Bell, Plus, Sun, Moon, Languages, Check, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';
import Modal from './Modal';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../api/client';

export default function Header() {
  const [showModal, setShowModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const { logout, user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { language, toggleLanguage, t, dir } = useLanguage();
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
      <header className="h-20 flex items-center justify-between px-8 bg-white/70 dark:bg-[#0f172a]/70 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-800/50 sticky top-0 z-30">
        {/* شريط البحث */}
        <div className={`relative w-96 hidden md:block ${dir === 'rtl' ? 'ml-4' : 'mr-4'}`}>
          <Search className={`absolute ${dir === 'rtl' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-400`} size={18} />
          <input
            type="text"
            placeholder={t('searchProjects')}
            className={`w-full bg-slate-100 dark:bg-[#1e293b] border-none rounded-2xl py-3 ${dir === 'rtl' ? 'pr-12 pl-4' : 'pl-12 pr-4'} text-sm focus:ring-2 focus:ring-primary-500 shadow-sm dark:text-white outline-none transition-all`}
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3">
          {/* زر تبديل اللغة */}
          <button 
            onClick={toggleLanguage} 
            className="p-3 rounded-2xl bg-white dark:bg-[#1e293b] text-slate-600 dark:text-slate-300 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300"
          >
            <Languages size={20} />
            <span className="sr-only">{language === 'en' ? 'العربية' : 'English'}</span>
          </button>

          {/* زر تبديل الثيم */}
          <button 
            onClick={toggleTheme} 
            className="p-3 rounded-2xl bg-white dark:bg-[#1e293b] text-slate-600 dark:text-yellow-400 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* زر الإشعارات */}
          <div className="relative" ref={dropdownRef}>
            <button 
              className="p-3 rounded-2xl bg-white dark:bg-[#1e293b] text-slate-600 dark:text-slate-300 shadow-md relative hover:shadow-lg hover:scale-105 transition-all duration-300"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell size={20} />
              {notifications.some(n => !n.is_read) && (
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-[#1e293b] animate-pulse" />
              )}
            </button>
            
            {showNotifications && (
              <div className={`absolute ${dir === 'rtl' ? 'left-0' : 'right-0'} mt-3 w-80 bg-white dark:bg-[#1e293b] rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 z-50 overflow-hidden animate-scale-in`}>
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <h3 className="font-black text-sm dark:text-white">{t('notifications')}</h3>
                  <span className="text-[10px] text-slate-400">{notifications.filter(n => !n.is_read).length} new</span>
                </div>
                <div className="max-h-96 overflow-y-auto custom-scrollbar">
                  {notifications.length === 0 ? (
                    <p className="p-8 text-center text-slate-400 text-xs">{t('noNotifications')}</p>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className={`p-4 border-b border-slate-50 dark:border-slate-800/50 flex gap-3 transition-all ${!n.is_read ? 'bg-primary-50/50 dark:bg-primary-500/5' : ''}`}>
                        <div className="mt-1">{getIcon(n.type)}</div>
                        <div className="flex-1">
                          <p className="text-xs font-medium dark:text-slate-200">{n.message}</p>
                          <p className="text-[10px] text-slate-400 mt-1">{new Date(n.created_at).toLocaleDateString()}</p>
                        </div>
                        {!n.is_read && (
                          <button 
                            onClick={() => markAsRead(n.id)} 
                            className="text-primary-500 hover:bg-primary-50 p-1 rounded-full transition-all"
                          >
                            <Check size={14} />
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* زر مشروع جديد */}
          <button
            className="flex items-center gap-2 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-primary-500/25 transition-all hover:scale-105 active:scale-95"
            onClick={() => setShowModal(true)}
          >
            <Plus size={18} />
            {t('newProject')}
          </button>
        </div>
      </header>
      
      {showModal && (
        <Modal 
          type="project" 
          onClose={() => setShowModal(false)} 
          onSave={() => { 
            setShowModal(false); 
            window.dispatchEvent(new Event('project-created')); 
          }} 
        />
      )}
    </>
  );
}