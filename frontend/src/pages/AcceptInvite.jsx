import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CheckCircle, XCircle, Building2, Loader,
  User, Shield, Mail, MessageSquare
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function AcceptInvite() {
  const { inviteId } = useParams();
  const navigate = useNavigate();
  const { token, fetchWorkspaces } = useAuth();
  const { t, dir } = useLanguage();

  // States: loading | preview | accepting | success | error | login_required
  const [status, setStatus] = useState('loading');
  const [invite, setInvite] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // ── Step 1: Load invite PREVIEW (no accepting yet) ──
  useEffect(() => {
    const loadPreview = async () => {
      if (!token) {
        localStorage.setItem('pendingInvite', inviteId);
        setStatus('login_required');
        return;
      }
      try {
        const data = await api.getInvitePreview(inviteId);
        setInvite(data);
        setStatus('preview');
      } catch (err) {
        setErrorMsg(err?.message || t('inviteExpiredDefault'));
        setStatus('error');
      }
    };
    loadPreview();
  }, [inviteId, token]);

  // ── Step 2: User clicks Accept ──
  const handleAccept = async () => {
    setStatus('accepting');
    try {
      await api.acceptInvite(inviteId);
      await fetchWorkspaces();
      setStatus('success');
      setTimeout(() => navigate('/dashboard'), 3000);
    } catch (err) {
      setErrorMsg(err?.message || t('inviteExpiredDefault'));
      setStatus('error');
    }
  };

  const handleDecline = () => navigate('/dashboard');

  const handleLoginRedirect = () => {
    localStorage.setItem('pendingInvite', inviteId);
    navigate('/login');
  };

  const handleRegisterRedirect = () => {
    localStorage.setItem('pendingInvite', inviteId);
    navigate('/register');
  };

  const roleColors = {
    admin:   'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    manager: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
    member:  'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  };

  // Localize role label
  const roleLabel = (role) => {
    const map = { admin: 'Admin', manager: 'Manager', member: 'Member' };
    return map[role] || role;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md"
      dir={dir}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        <div className="bg-white dark:bg-[#1e293b] rounded-3xl shadow-2xl border border-white/20 dark:border-slate-700/50 overflow-hidden">

          {/* Logo Header */}
          <div className="flex items-center justify-center gap-3 p-6 pb-0">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-black text-base">P</span>
            </div>
            <span className="text-lg font-black text-slate-800 dark:text-white">ProjectPlanner</span>
          </div>

          <div className="p-8">
            <AnimatePresence mode="wait">

              {/* ── LOADING ── */}
              {status === 'loading' && (
                <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-6">
                  <Loader size={32} className="text-indigo-500 animate-spin mx-auto mb-4" />
                  <p className="text-slate-500 text-sm">{t('loadingInvitation')}</p>
                </motion.div>
              )}

              {/* ── PREVIEW ── */}
              {status === 'preview' && invite && (
                <motion.div key="preview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <Building2 size={28} className="text-indigo-500" />
                    </div>
                    <h1 className="text-xl font-black text-slate-800 dark:text-white">{t('youveBeenInvited')}</h1>
                    <p className="text-slate-500 text-sm mt-1">{t('reviewBeforeAccepting')}</p>
                  </div>

                  {/* Invite Details Card */}
                  <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 space-y-3 mb-6">

                    {invite.project_name && (
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Building2 size={14} className="text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 font-medium">{t('inviteProject')}</p>
                          <p className="text-sm font-bold text-slate-800 dark:text-white">{invite.project_name}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Shield size={14} className="text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-medium">{t('inviteRole')}</p>
                        <span className={`text-xs font-black px-2 py-0.5 rounded-lg ${roleColors[invite.role] || roleColors.member}`}>
                          {roleLabel(invite.role)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-100 dark:bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <User size={14} className="text-purple-600 dark:text-purple-400" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-medium">{t('invitedBy')}</p>
                        <p className="text-sm font-bold text-slate-800 dark:text-white">{invite.invited_by_name}</p>
                      </div>
                    </div>

                    {invite.message && (
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                          <MessageSquare size={14} className="text-slate-500" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 font-medium">{t('inviteMessage')}</p>
                          <p className="text-sm text-slate-600 dark:text-slate-300 italic">"{invite.message}"</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className={`flex gap-3 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                    <button
                      onClick={handleDecline}
                      className="flex-1 py-3 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 font-bold rounded-xl text-sm transition-all"
                    >
                      {t('declineInvite')}
                    </button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleAccept}
                      className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-indigo-500/25"
                    >
                      {t('acceptInvitation')} ✓
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {/* ── ACCEPTING ── */}
              {status === 'accepting' && (
                <motion.div key="accepting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-6">
                  <Loader size={32} className="text-indigo-500 animate-spin mx-auto mb-4" />
                  <h2 className="text-lg font-black text-slate-800 dark:text-white mb-1">{t('joiningProject')}</h2>
                  <p className="text-slate-500 text-sm">{t('addingYouTo')} {invite?.project_name || '...'}</p>
                </motion.div>
              )}

              {/* ── SUCCESS ── */}
              {status === 'success' && (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                    className="w-16 h-16 bg-emerald-50 dark:bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  >
                    <CheckCircle size={32} className="text-emerald-500" />
                  </motion.div>
                  <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">{t('youreIn')}</h2>
                  {invite?.project_name && (
                    <div className="flex items-center justify-center gap-2 mb-3">
                      <Building2 size={14} className="text-indigo-500" />
                      <p className="text-indigo-600 dark:text-indigo-400 font-bold text-sm">{invite.project_name}</p>
                    </div>
                  )}
                  <p className="text-slate-500 text-sm mb-6">{t('successfullyJoined')}</p>
                  <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 3 }}
                      className="bg-emerald-500 h-1.5 rounded-full"
                    />
                  </div>
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="mt-4 w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-all text-sm"
                  >
                    {t('goToDashboardNow')}
                  </button>
                </motion.div>
              )}

              {/* ── LOGIN REQUIRED ── */}
              {status === 'login_required' && (
                <motion.div key="login_required" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
                  <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Mail size={28} className="text-indigo-500" />
                  </div>
                  <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">{t('youveBeenInvited')}</h2>
                  <p className="text-slate-500 text-sm mb-6">{t('signInToContinue')}</p>
                  <div className="flex flex-col gap-3">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleLoginRedirect}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition-all"
                    >
                      {t('signInContinueBtn')}
                    </motion.button>
                    <button
                      onClick={handleRegisterRedirect}
                      className="w-full py-3 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-white font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-600 transition-all text-sm"
                    >
                      {t('createNewAccount')}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ── ERROR ── */}
              {status === 'error' && (
                <motion.div key="error" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center">
                  <div className="w-16 h-16 bg-red-50 dark:bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <XCircle size={32} className="text-red-500" />
                  </div>
                  <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">{t('invitationInvalid')}</h2>
                  <p className="text-slate-500 text-sm mb-6">{errorMsg || t('inviteExpiredDefault')}</p>
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="w-full py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all text-sm"
                  >
                    {t('goToDashboard')}
                  </button>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
