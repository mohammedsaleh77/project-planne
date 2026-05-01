import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckCircle, XCircle, Loader, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';

export default function ResetPassword() {
  const { uid, token } = useParams();
  const navigate = useNavigate();
  const { t, dir } = useLanguage();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('form'); // form | success | error
  const [error, setError] = useState('');

  useEffect(() => {
    if (!uid || !token) {
      setStatus('error');
      setError(t('linkExpiredMsg'));
    }
  }, [uid, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError(t('passwordsDoNotMatch'));
      return;
    }
    if (newPassword.length < 6) {
      setError(t('passwordTooShort'));
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid, token, new_password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      setStatus('success');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.message);
      if (err.message.toLowerCase().includes('invalid') || err.message.toLowerCase().includes('expired')) {
        setStatus('error');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Password strength calculator
  const getStrength = (pwd) => {
    if (!pwd) return { score: 0, label: '', color: '' };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    const levels = [
      { label: t('passwordStrengthTooShort'), color: 'bg-red-400' },
      { label: t('passwordStrengthWeak'),     color: 'bg-orange-400' },
      { label: t('passwordStrengthFair'),     color: 'bg-yellow-400' },
      { label: t('passwordStrengthGood'),     color: 'bg-blue-400' },
      { label: t('passwordStrengthStrong'),   color: 'bg-emerald-500' },
    ];
    return levels[score] || levels[0];
  };

  const strength = getStrength(newPassword);
  const strengthScore = newPassword
    ? ['passwordStrengthTooShort','passwordStrengthWeak','passwordStrengthFair','passwordStrengthGood','passwordStrengthStrong']
        .indexOf(Object.keys({
          passwordStrengthTooShort: t('passwordStrengthTooShort'),
          passwordStrengthWeak: t('passwordStrengthWeak'),
          passwordStrengthFair: t('passwordStrengthFair'),
          passwordStrengthGood: t('passwordStrengthGood'),
          passwordStrengthStrong: t('passwordStrengthStrong'),
        }).find(k => ({ passwordStrengthTooShort: t('passwordStrengthTooShort'), passwordStrengthWeak: t('passwordStrengthWeak'), passwordStrengthFair: t('passwordStrengthFair'), passwordStrengthGood: t('passwordStrengthGood'), passwordStrengthStrong: t('passwordStrengthStrong') })[k] === strength.label))
    : 0;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" dir={dir}>
      <div className="absolute inset-0 bg-gradient-to-br from-violet-500/20 via-purple-500/20 to-indigo-500/20 animate-pulse" />
      <div className="absolute inset-0 backdrop-blur-3xl" />
      <div className="absolute top-20 left-10 w-72 h-72 bg-violet-500/30 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 right-10 w-80 h-80 bg-indigo-500/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        <div className="bg-white/80 dark:bg-[#1e293b]/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-slate-700/50 overflow-hidden">
          <div className="p-8">

            {/* Logo */}
            <div className="flex items-center justify-center gap-3 mb-8">
              <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-black text-lg">P</span>
              </div>
              <span className="text-xl font-black text-slate-800 dark:text-white">ProjectPlanner</span>
            </div>

            {/* ─── FORM ─── */}
            {status === 'form' && (
              <>
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-violet-50 dark:bg-violet-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <ShieldCheck size={28} className="text-violet-500" />
                  </div>
                  <h1 className="text-2xl font-black text-slate-800 dark:text-white">{t('setNewPassword')}</h1>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">{t('setNewPasswordSubtitle')}</p>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-3 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl text-sm text-center font-medium mb-4"
                  >
                    {error}
                  </motion.div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  {/* New Password */}
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-wider">
                      {t('newPassword')}
                    </label>
                    <div className="relative">
                      <Lock
                        className={`absolute ${dir === 'rtl' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-400`}
                        size={18}
                      />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        dir="ltr"
                        className={`w-full ${dir === 'rtl' ? 'pr-12 pl-12' : 'pl-12 pr-12'} py-3 bg-slate-100 dark:bg-slate-800/50 border-none rounded-xl text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all dark:text-white`}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className={`absolute ${dir === 'rtl' ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors`}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>

                    {/* Strength Bar */}
                    {newPassword && (
                      <div className="space-y-1">
                        <div className="flex gap-1">
                          {[0, 1, 2, 3].map((i) => (
                            <div
                              key={i}
                              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                                i < strengthScore ? strength.color : 'bg-slate-200 dark:bg-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-xs text-slate-400">{strength.label}</p>
                      </div>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-wider">
                      {t('confirmPassword')}
                    </label>
                    <div className="relative">
                      <Lock
                        className={`absolute ${dir === 'rtl' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-400`}
                        size={18}
                      />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        dir="ltr"
                        className={`w-full ${dir === 'rtl' ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-3 bg-slate-100 dark:bg-slate-800/50 border-none rounded-xl text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all dark:text-white ${
                          confirmPassword && confirmPassword !== newPassword
                            ? 'ring-2 ring-red-400'
                            : confirmPassword && confirmPassword === newPassword
                            ? 'ring-2 ring-emerald-400'
                            : ''
                        }`}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                      />
                    </div>
                    {confirmPassword && confirmPassword !== newPassword && (
                      <p className="text-xs text-red-500">{t('passwordsDoNotMatch')}</p>
                    )}
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isLoading || (confirmPassword && confirmPassword !== newPassword)}
                    className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white py-3.5 rounded-xl font-black text-sm transition-all shadow-lg shadow-violet-500/25 disabled:opacity-50 mt-2"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center gap-2">
                        <Loader size={16} className="animate-spin" />
                        <span>{t('resetting')}</span>
                      </div>
                    ) : t('resetPassword')}
                  </motion.button>
                </form>
              </>
            )}

            {/* ─── SUCCESS ─── */}
            {status === 'success' && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                  className="w-16 h-16 bg-emerald-50 dark:bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4"
                >
                  <CheckCircle size={32} className="text-emerald-500" />
                </motion.div>
                <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">{t('passwordReset')} 🎉</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-2">{t('passwordResetSuccess')}</p>
                <p className="text-slate-400 text-xs mb-6">{t('redirectingToSignIn')}</p>
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5 mb-4">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 3 }}
                    className="bg-emerald-500 h-1.5 rounded-full"
                  />
                </div>
                <button
                  onClick={() => navigate('/login')}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-all text-sm"
                >
                  {t('signInNow')}
                </button>
              </motion.div>
            )}

            {/* ─── ERROR ─── */}
            {status === 'error' && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
                <div className="w-16 h-16 bg-red-50 dark:bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <XCircle size={32} className="text-red-500" />
                </div>
                <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">{t('linkExpired')}</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">{error || t('linkExpiredMsg')}</p>
                <Link
                  to="/forgot-password"
                  className="block w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition-all text-center"
                >
                  {t('requestNewLink')}
                </Link>
              </motion.div>
            )}

            {/* Back to Login */}
            {status !== 'success' && (
              <div className="mt-6 text-center">
                <Link
                  to="/login"
                  className="text-sm text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold transition-colors"
                >
                  {dir === 'rtl' ? `${t('backToSignIn')} →` : `← ${t('backToSignIn')}`}
                </Link>
              </div>
            )}

          </div>
        </div>
      </motion.div>
    </div>
  );
}
