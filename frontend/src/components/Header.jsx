import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Bell, Filter, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../api/client';
import { motion, AnimatePresence } from 'framer-motion';

export default function Header({ sidebarCollapsed = false }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const { isDark } = useTheme();
  const { t, dir } = useLanguage();
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data.slice(0, 5));
    } catch (error) { console.error(error); }
  }, []);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearch(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      clearInterval(interval);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [loadNotifications]);

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.length > 2) {
      try {
        const projects = await api.getProjects();
        const tasks = await api.getTasks();
        const filteredProjects = projects.filter(p => 
          p.name.toLowerCase().includes(query.toLowerCase())
        );
        const filteredTasks = tasks.filter(t => 
          t.title.toLowerCase().includes(query.toLowerCase())
        );
        setSearchResults([...filteredProjects.slice(0, 3), ...filteredTasks.slice(0, 3)]);
      } catch (error) {
        console.error(error);
      }
    } else {
      setSearchResults([]);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.markNotificationRead(id);
      loadNotifications();
    } catch (error) { console.error(error); }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'success': return '🎉';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      default: return '📌';
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <>
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      
      <header className="sticky top-0 z-30 w-full bg-white/80 dark:bg-[#0f172a]/80 backdrop-blur-xl border-b border-white/30 dark:border-slate-800/50 shadow-sm">
        <div className="px-4 md:px-6 py-3 flex items-center justify-between">
          
          {/* Left Section - Menu Button (Mobile only) */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              <Menu size={20} className="text-slate-600 dark:text-slate-300" />
            </button>
            
            {/* Mobile Logo */}
            <div className="lg:hidden flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-md">
                <span className="font-black text-sm">P</span>
              </div>
              <span className="font-black text-sm dark:text-white">Project<span className="text-primary-600">Planner</span></span>
            </div>
          </div>

          {/* Center - Search Bar */}
          <div className="relative flex-1 max-w-md mx-4" ref={searchRef}>
            <div className="relative">
              <Search className={`absolute ${dir === 'rtl' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`} size={18} />
              <input
                type="text"
                placeholder={t('searchProjects')}
                className={`w-full ${dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2 bg-slate-100 dark:bg-slate-800/50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 transition-all outline-none dark:text-white`}
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                onFocus={() => setShowSearch(true)}
              />
            </div>
            
            <AnimatePresence>
              {showSearch && searchResults.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 z-50 overflow-hidden`}
                >
                  <div className="p-3 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-bold text-slate-400 uppercase">{t('searchResults')}</p>
                  </div>
                  {searchResults.map(result => (
                    <div key={result.id} className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all cursor-pointer">
                      <p className="text-sm font-medium dark:text-white">{result.name || result.title}</p>
                      <p className="text-xs text-slate-400">{result.description?.slice(0, 50)}</p>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Section - Actions */}
          <div className={`flex items-center gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            {/* Search Filters Button */}
            <button className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
              <Filter size={18} className="text-slate-500" />
            </button>

            {/* Notifications */}
            <div className="relative" ref={dropdownRef}>
              <button 
                className="relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <Bell size={18} className="text-slate-500" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`absolute ${dir === 'rtl' ? 'left-0' : 'right-0'} top-full mt-2 w-80 bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 z-50 overflow-hidden`}
                  >
                    <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                      <h3 className="font-bold dark:text-white">{t('notifications')}</h3>
                      <span className="text-[10px] text-primary-500 font-bold">{unreadCount} new</span>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell size={32} className="mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                          <p className="text-sm text-slate-400">{t('noNotifications')}</p>
                        </div>
                      ) : (
                        notifications.map(n => (
                          <div 
                            key={n.id} 
                            className={`p-4 border-b border-slate-50 dark:border-slate-800/50 flex gap-3 transition-all ${!n.is_read ? 'bg-primary-50/50 dark:bg-primary-500/5' : ''}`}
                          >
                            <div className="text-xl">{getNotificationIcon(n.type)}</div>
                            <div className="flex-1">
                              <p className="text-sm font-medium dark:text-slate-200">{n.message}</p>
                              <p className="text-[10px] text-slate-400 mt-1">{new Date(n.created_at).toLocaleDateString()}</p>
                            </div>
                            {!n.is_read && (
                              <button 
                                onClick={() => markAsRead(n.id)} 
                                className="text-primary-500 hover:bg-primary-50 p-1 rounded-full transition-all"
                              >
                                ✓
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Avatar */}
            <div className="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-800">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md overflow-hidden">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  user?.name?.slice(0, 2).toUpperCase() || 'U'
                )}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-bold dark:text-white">{user?.name || 'User'}</p>
                <p className="text-[10px] text-slate-400">{user?.role || 'Member'}</p>
              </div>
            </div>
          </div>
        </div>
      </header>
      
      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className="fixed top-0 left-0 bottom-0 w-72 z-50 lg:hidden"
          >
            <div className="h-full bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-xl border-r border-white/30 dark:border-slate-800/50 shadow-2xl">
              {/* نفس محتوى الـ Sidebar للجوال */}
              <div className="p-4 border-b border-slate-100 dark:border-slate-800/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                    <span className="font-black text-xl">P</span>
                  </div>
                  <span className="font-black text-xl tracking-tighter dark:text-white">
                    Project<span className="text-primary-600">Planner</span>
                  </span>
                </div>
              </div>
              {/* Add mobile navigation here similar to desktop sidebar */}
              <div className="p-4">
                <p className="text-slate-400 text-center text-sm">استخدم القائمة الجانبية للتنقل</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}