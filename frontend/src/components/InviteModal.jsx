import { useState, useEffect } from 'react';
import { X, Mail, Send, UserPlus, AlertCircle, CheckCircle, FolderKanban } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../api/client';

export default function InviteModal({ onClose, onSuccess, projectId: initialProjectId }) {
  const { t, dir } = useLanguage();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('member');
  const [message, setMessage] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState(initialProjectId || '');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!initialProjectId) {
      const fetchProjects = async () => {
        try {
          const data = await api.getProjects();
          setProjects(data);
          if (data.length > 0) setSelectedProjectId(data[0].id);
        } catch (err) {
          console.error('Failed to load projects:', err);
        }
      };
      fetchProjects();
    }
  }, [initialProjectId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email.trim()) {
      setError(t('emailRequired'));
      return;
    }
    
    if (!email.includes('@') || !email.includes('.')) {
      setError(t('invalidEmail'));
      return;
    }

    if (!selectedProjectId) {
      setError(t('projectRequired') || 'Project is required');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      await api.sendInvite({ 
        email, 
        role, 
        message, 
        project_id: selectedProjectId 
      });
      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
      }, 1500);
    } catch (err) {
      setError(err.message || t('inviteError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
        onClick={onClose}
      />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-md bg-white/90 dark:bg-[#1e293b]/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-slate-700/50 overflow-hidden"
        dir={dir}
      >
        <div className={`flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-100 dark:bg-primary-500/20 rounded-xl">
              <UserPlus size={18} className="text-primary-600 dark:text-primary-400" />
            </div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">{t('inviteTeamMember')}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <X size={18} className="text-slate-400" />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 mx-auto bg-emerald-100 dark:bg-emerald-500/20 rounded-full flex items-center justify-center mb-4">
              <CheckCircle size={32} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">{t('inviteSent')}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t('inviteSentTo')} <span className="font-bold">{email}</span>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {!initialProjectId && (
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-wider mb-2">
                  {t('selectProject') || 'Select Project'}
                </label>
                <div className="relative">
                  <FolderKanban className={`absolute ${dir === 'rtl' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`} size={16} />
                  <select
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className={`w-full ${dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-3 bg-slate-100 dark:bg-slate-800/50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all dark:text-white appearance-none`}
                  >
                    {projects.length === 0 && <option value="">{t('noProjectsFound')}</option>}
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-wider mb-2">
                {t('emailAddress')}
              </label>
              <div className="relative">
                <Mail className={`absolute ${dir === 'rtl' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`} size={16} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full ${dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-3 bg-slate-100 dark:bg-slate-800/50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all dark:text-white`}
                  placeholder="colleague@example.com"
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-wider mb-2">
                {t('role')}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'member', label: t('member'), icon: '👤' },
                  { value: 'manager', label: t('manager'), icon: '⭐' },
                  { value: 'admin', label: t('admin'), icon: '👑' }
                ].map(option => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setRole(option.value)}
                    className={`py-2.5 rounded-xl text-sm font-bold transition-all ${
                      role === option.value
                        ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-md'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span className="text-base">{option.icon}</span>
                    <span className="ml-1">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-wider mb-2">
                {t('personalMessage')} ({t('optional')})
              </label>
              <textarea
                rows="2"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800/50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all resize-none dark:text-white"
                placeholder={t('inviteMessagePlaceholder')}
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-500/10 rounded-xl text-red-600 dark:text-red-400 text-xs">
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-bold text-sm hover:from-primary-700 hover:to-primary-600 transition-all shadow-lg shadow-primary-500/25 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {t('sending')}
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    {t('sendInvite')}
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}