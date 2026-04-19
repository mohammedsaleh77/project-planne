import { useState } from 'react';
import { Sparkles, Play, Save, ChevronRight, Clock, Tag, BrainCircuit, Wand2, Loader2 } from 'lucide-react';
import { api } from '../api/client';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

const PRIORITY_STYLES = {
  critical: 'bg-red-50 text-red-600 border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
  high: 'bg-orange-50 text-orange-600 border-orange-100 dark:bg-orange-500/10 dark:text-orange-400 dark:border-orange-500/20',
  medium: 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
  low: 'bg-slate-50 text-slate-600 border-slate-100 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20',
};

export default function AIPlanner() {
  const navigate = useNavigate();
  const { t, dir } = useLanguage();
  const [projectName, setProjectName] = useState('');
  const [goals, setGoals] = useState('');
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!goals.trim()) return;
    setError('');
    setLoading(true);
    setPlan(null);
    setSaved(false);
    try {
      const result = await api.generatePlan({ projectName: projectName.trim(), goals: goals.trim() });
      setPlan(result);
    } catch (err) {
      setError(err.message || 'Failed to generate plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!plan) return;
    setSaving(true);
    try {
      await api.savePlan({
        name: plan.projectName,
        description: goals,
        tasks: plan.tasks
      });
      setSaved(true);
      setTimeout(() => navigate('/projects'), 1500);
    } catch (err) {
      setError('Failed to save project');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 flex flex-col gap-8" dir={dir}>
      {/* Header */}
      <div className={`flex items-center gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
        <div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl shadow-lg shadow-purple-500/25">
          <BrainCircuit className="text-white" size={32} />
        </div>
        <div className={`${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
          <h1 className="text-3xl font-black bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
            {t('aiProjectPlanner')}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">{t('aiDescription')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Input Form */}
        <motion.div 
          initial={{ opacity: 0, x: dir === 'rtl' ? 20 : -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-5 bg-white/80 dark:bg-[#1e293b]/70 backdrop-blur-xl p-8 rounded-3xl border border-white/30 dark:border-slate-700/50 shadow-xl"
        >
          <form onSubmit={handleGenerate} className="flex flex-col gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                {t('projectName')}
              </label>
              <input
                className="w-full bg-slate-100 dark:bg-slate-800/50 border-none rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-purple-500 transition-all outline-none dark:text-white"
                placeholder={t('projectNamePlaceholder')}
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                {t('yourGoals')}
              </label>
              <textarea
                className="w-full bg-slate-100 dark:bg-slate-800/50 border-none rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-purple-500 transition-all outline-none min-h-[150px] resize-none dark:text-white"
                placeholder={t('goalsPlaceholder')}
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                required
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-3 shadow-xl shadow-purple-500/25 disabled:opacity-50 transition-all"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Loader2 size={18} className="animate-spin" />
                  <span>{t('thinking')}</span>
                </div>
              ) : (
                <>
                  <Sparkles size={18} />
                  <span>{t('generateBlueprint')}</span>
                </>
              )}
            </motion.button>
          </form>

          {error && (
            <p className="mt-4 text-red-500 text-xs font-bold text-center bg-red-50 dark:bg-red-500/10 p-3 rounded-xl">{error}</p>
          )}
        </motion.div>

        {/* Results Section */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {!plan && !loading && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="h-full border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-3xl flex flex-col items-center justify-center p-12 text-center text-slate-400 bg-white/40 dark:bg-slate-800/20 backdrop-blur-sm"
              >
                <div className="p-5 bg-slate-100 dark:bg-slate-800 rounded-full mb-4">
                  <Sparkles size={48} className="opacity-20" />
                </div>
                <p className="font-bold">{t('aiGeneratedPlan')}</p>
                <p className="text-xs mt-2">{t('generateBlueprint')}</p>
              </motion.div>
            )}

            {loading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-20 bg-slate-100 dark:bg-slate-800/50 animate-pulse rounded-2xl" />
                ))}
              </motion.div>
            )}

            {plan && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/80 dark:bg-[#1e293b]/70 backdrop-blur-xl rounded-3xl border border-white/30 dark:border-slate-700/50 shadow-xl overflow-hidden flex flex-col max-h-[700px]"
              >
                <div className="p-6 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex justify-between items-center">
                  <div className={`${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                    <h2 className="text-lg font-black">{plan.projectName || t('aiGeneratedPlan')}</h2>
                    <p className="text-xs text-slate-300 font-medium">
                      {t('aiGeneratedPlan')} {plan.tasks?.length || 0} {t('tasks')}
                    </p>
                  </div>
                  <div className="p-2 bg-white/10 rounded-xl">
                    <Wand2 size={20} className="text-purple-400" />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                  {plan.tasks?.map((task, idx) => (
                    <motion.div
                      initial={{ opacity: 0, x: dir === 'rtl' ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      key={idx}
                      className="p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50 hover:border-purple-200 dark:hover:border-purple-500/30 transition-colors bg-white/50 dark:bg-slate-800/30 group"
                    >
                      <div className={`flex justify-between items-start gap-3 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                        <div className="flex-1">
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                            {task.title}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{task.description}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase border ${PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium}`}>
                          {task.priority}
                        </span>
                      </div>
                      
                      <div className={`flex items-center gap-4 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/50 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                        <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                          <Clock size={12} /> {task.estimatedHours || 2}h
                        </div>
                        <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                          <Tag size={12} /> {task.tags?.[0] || 'Task'}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="p-6 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-700/50">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSave}
                    disabled={saving || saved}
                    className={`w-full py-4 rounded-2xl text-white font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                      saved 
                        ? 'bg-gradient-to-r from-emerald-500 to-green-600 shadow-emerald-500/25' 
                        : 'bg-gradient-to-r from-primary-600 to-primary-500 shadow-primary-500/25'
                    }`}
                  >
                    {saved ? (
                      <>
                        <ChevronRight size={18} />
                        <span>{t('savedSuccess')}</span>
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        <span>{saving ? t('saving') : t('saveProject')}</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}