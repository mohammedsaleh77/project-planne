import { useState } from 'react';
import { ChevronDown, Plus, Check, Building2, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../api/client';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function WorkspaceSelector({ isCollapsed }) {
  const { activeWorkspace, workspaces, switchWorkspace, fetchWorkspaces } = useAuth();
  const { t, dir } = useLanguage();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  const handleSelect = (ws) => {
    switchWorkspace(ws);
    setIsOpen(false);
    window.location.reload();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const created = await api.createWorkspace({ name: newName.trim() });
      await fetchWorkspaces();
      switchWorkspace(created);
      setNewName('');
      setShowCreate(false);
      setIsOpen(false);
      window.location.reload();
    } catch (err) {
      console.error('Failed to create workspace:', err);
    } finally {
      setCreating(false);
    }
  };

  if (isCollapsed) {
    return (
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-2 flex justify-center"
        title={activeWorkspace?.name || 'Workspace'}
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md">
          {activeWorkspace?.name?.charAt(0)?.toUpperCase() || 'W'}
        </div>
      </button>
    );
  }

  return (
    <div className="relative px-3 py-2">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-500/10 dark:to-purple-500/10 border border-indigo-100 dark:border-indigo-500/20 hover:shadow-md transition-all ${dir === 'rtl' ? 'flex-row-reverse text-right' : ''}`}
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-sm flex-shrink-0">
          {activeWorkspace?.name?.charAt(0)?.toUpperCase() || 'W'}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            {t('workspace') || 'Workspace'}
          </p>
          <p className="text-sm font-black text-slate-800 dark:text-white truncate">
            {activeWorkspace?.name || t('selectWorkspace') || 'Select Workspace'}
          </p>
        </div>
        <ChevronDown size={14} className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className={`absolute ${dir === 'rtl' ? 'right-3 left-3' : 'left-3 right-3'} top-full mt-1 z-50 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden`}
          >
            <div className="max-h-48 overflow-y-auto p-1.5">
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => handleSelect(ws)}
                  className={`w-full flex items-center gap-2 p-2 rounded-lg text-sm transition-all ${dir === 'rtl' ? 'flex-row-reverse text-right' : ''} ${
                    ws.id === activeWorkspace?.id
                      ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="w-6 h-6 rounded bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                    {ws.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <span className="flex-1 truncate font-medium">{ws.name}</span>
                  {ws.id === activeWorkspace?.id && <Check size={14} className="text-indigo-500" />}
                </button>
              ))}
            </div>

            <div className="border-t border-slate-100 dark:border-slate-700 p-1.5">
              {showCreate ? (
                <form onSubmit={handleCreate} className="flex gap-1.5">
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder={t('workspaceName') || 'Workspace name...'}
                    className="flex-1 px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-700 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 dark:text-white"
                    autoFocus
                  />
                  <button
                    type="submit"
                    disabled={creating || !newName.trim()}
                    className="px-2.5 py-1.5 bg-indigo-500 text-white text-xs font-bold rounded-lg disabled:opacity-50"
                  >
                    {creating ? '...' : (t('create') || 'Create')}
                  </button>
                </form>
              ) : (
                <>
                  <button
                    onClick={() => setShowCreate(true)}
                    className={`w-full flex items-center gap-2 p-2 rounded-lg text-sm text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 font-medium transition-all ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}
                  >
                    <Plus size={14} />
                    <span>{t('newWorkspace') || 'New Workspace'}</span>
                  </button>
                  <button
                    onClick={() => { setIsOpen(false); navigate('/workspace-settings'); }}
                    className={`w-full flex items-center gap-2 p-2 rounded-lg text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 font-medium transition-all ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}
                  >
                    <Settings size={14} />
                    <span>{t('workspaceSettings') || 'Workspace Settings'}</span>
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
