import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle, Loader } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const { t, dir } = useLanguage();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Something went wrong');
      }
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" dir={dir}>
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20 animate-pulse" />
      <div className="absolute inset-0 backdrop-blur-3xl" />
      <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-500/30 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 right-10 w-80 h-80 bg-purple-500/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />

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
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-black text-lg">P</span>
              </div>
              <span className="text-xl font-black text-slate-800 dark:text-white">ProjectPlanner</span>
            </div>

            {!sent ? (
              <>
                {/* Header */}
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Mail size={28} className="text-indigo-500" />
                  </div>
                  <h1 className="text-2xl font-black text-slate-800 dark:text-white">{t('forgotPasswordTitle')}</h1>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">{t('forgotPasswordSubtitle')}</p>
                </div>

                {/* Error */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-3 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl text-sm text-center font-medium mb-4"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-wider">
                      {t('email')}
                    </label>
                    <div className="relative">
                      <Mail
                        className={`absolute ${dir === 'rtl' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-400`}
                        size={18}
                      />
                      <input
                        type="email"
                        dir="ltr"
                        className={`w-full ${dir === 'rtl' ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-3 bg-slate-100 dark:bg-slate-800/50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white`}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder="your@email.com"
                        autoFocus
                      />
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white py-3.5 rounded-xl font-black text-sm transition-all shadow-lg shadow-indigo-500/25 disabled:opacity-50 mt-2"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center gap-2">
                        <Loader size={16} className="animate-spin" />
                        <span>{t('sending')}</span>
                      </div>
                    ) : (
                      t('sendResetLink')
                    )}
                  </motion.button>
                </form>
              </>
            ) : (
              /* Success State */
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                  className="w-16 h-16 bg-emerald-50 dark:bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4"
                >
                  <CheckCircle size={32} className="text-emerald-500" />
                </motion.div>
                <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">{t('checkInbox')}</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-2">{t('resetEmailSent')}</p>
                <p className="text-indigo-600 dark:text-indigo-400 font-bold text-sm mb-4">{email}</p>
                <p className="text-xs text-slate-400 mb-6">
                  {t('resetLinkExpiry')} <strong>{t('oneHour')}</strong>. {t('checkSpam')}
                </p>
              </motion.div>
            )}

            {/* Back to Login */}
            <div className="mt-6 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold transition-colors"
              >
                {dir === 'rtl' ? null : <ArrowLeft size={14} />}
                {t('backToSignIn')}
                {dir === 'rtl' ? <ArrowLeft size={14} className="rotate-180" /> : null}
              </Link>
            </div>

          </div>
        </div>
      </motion.div>
    </div>
  );
}
