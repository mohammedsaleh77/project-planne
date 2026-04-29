import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Building2, Loader } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';

export default function AcceptInvite() {
  const { inviteId } = useParams();
  const navigate = useNavigate();
  const { token, fetchWorkspaces } = useAuth();
  const { dir } = useLanguage();

  const [status, setStatus] = useState('loading'); // loading | success | error | login_required
  const [message, setMessage] = useState('');
  const [workspaceName, setWorkspaceName] = useState('');

  useEffect(() => {
    const accept = async () => {
      if (!token) {
        // حفظ الـ invite في localStorage للعودة إليه بعد تسجيل الدخول
        localStorage.setItem('pendingInvite', inviteId);
        setStatus('login_required');
        return;
      }
      try {
        const res = await api.acceptInvite(inviteId);
        setWorkspaceName(res?.workspace_name || res?.project_name || 'Workspace');
        setStatus('success');
        // تحديث قائمة مساحات العمل
        await fetchWorkspaces();
        // انتقل للـ Dashboard بعد 3 ثواني
        setTimeout(() => navigate('/dashboard'), 3000);
      } catch (err) {
        const msg = err?.message || 'Invalid or expired invitation link.';
        setMessage(msg);
        setStatus('error');
      }
    };
    accept();
  }, [inviteId, token]);

  const handleLoginRedirect = () => {
    localStorage.setItem('pendingInvite', inviteId);
    navigate('/login');
  };

  const handleRegisterRedirect = () => {
    localStorage.setItem('pendingInvite', inviteId);
    navigate('/register');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-[#0f172a] dark:to-[#0b1120] flex items-center justify-center p-4" dir={dir}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
            <span className="text-white font-black text-lg">P</span>
          </div>
          <span className="text-xl font-black text-slate-800 dark:text-white">ProjectPlanner</span>
        </div>

        <div className="bg-white dark:bg-[#1e293b] rounded-3xl shadow-2xl shadow-slate-200/50 dark:shadow-black/30 p-8 border border-white/50 dark:border-slate-700/50">

          {/* Loading */}
          {status === 'loading' && (
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Loader size={32} className="text-indigo-500 animate-spin" />
              </div>
              <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">Processing Invitation...</h2>
              <p className="text-slate-500 text-sm">Please wait while we verify your invitation</p>
            </div>
          )}

          {/* Success */}
          {status === 'success' && (
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
                className="w-16 h-16 bg-emerald-50 dark:bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4"
              >
                <CheckCircle size={32} className="text-emerald-500" />
              </motion.div>
              <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">You're in! 🎉</h2>
              <div className="flex items-center justify-center gap-2 mb-3">
                <Building2 size={16} className="text-indigo-500" />
                <p className="text-indigo-600 dark:text-indigo-400 font-bold text-sm">{workspaceName}</p>
              </div>
              <p className="text-slate-500 text-sm mb-6">You've successfully joined the workspace. Redirecting to dashboard...</p>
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
                Go to Dashboard Now
              </button>
            </div>
          )}

          {/* Login Required */}
          {status === 'login_required' && (
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Building2 size={32} className="text-indigo-500" />
              </div>
              <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">You've been invited!</h2>
              <p className="text-slate-500 text-sm mb-6">Sign in or create a new account to accept this workspace invitation.</p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleLoginRedirect}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all text-sm"
                >
                  Sign In to Accept
                </button>
                <button
                  onClick={handleRegisterRedirect}
                  className="w-full py-2.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-white font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-600 transition-all text-sm"
                >
                  Create New Account
                </button>
              </div>
            </div>
          )}

          {/* Error */}
          {status === 'error' && (
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-16 h-16 bg-red-50 dark:bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4"
              >
                <XCircle size={32} className="text-red-500" />
              </motion.div>
              <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">Invitation Invalid</h2>
              <p className="text-slate-500 text-sm mb-6">{message}</p>
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all text-sm"
              >
                Go to Dashboard
              </button>
            </div>
          )}

        </div>
      </motion.div>
    </div>
  );
}
